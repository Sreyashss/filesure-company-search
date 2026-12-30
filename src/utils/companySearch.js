import Fuse from 'fuse.js'
import {
  normalizeCompanyName,
  toSearchableCompanyName,
} from './prepareCompanies.js'

const FULL_CIN_REGEX = /^[lu]\d{5}[a-z]{2}\d{4}[a-z]{3}\d{6}$/
const ALPHANUMERIC_REGEX = /^[a-z0-9]+$/
const CIN_TYPE_CODES = new Set(['ptc', 'plc'])

export const CIN_NOT_FOUND_MESSAGE =
  'No exact CIN match found. Please check the company number.'

export const MATCH_PRIORITY = {
  exact_cin: 0,
  exact_current: 1,
  exact_previous: 2,
  partial_cin: 3,
  partial_current: 4,
  partial_previous: 5,
  fuzzy: 6,
  none: 99,
}

const FUSE_BASE_OPTIONS = {
  includeScore: true,
  includeMatches: true,
  ignoreLocation: true,
  threshold: 0.3,
  distance: 100,
  minMatchCharLength: 2,
}

function compactCinQuery(rawQuery) {
  return rawQuery.replace(/[\s,\-_/]+/g, '').toLowerCase()
}

function getCinQueryKind(rawQuery) {
  const compact = compactCinQuery(rawQuery)
  if (!compact) return null
  if (FULL_CIN_REGEX.test(compact)) return 'full'
  if (CIN_TYPE_CODES.has(compact)) return 'partial'
  if (ALPHANUMERIC_REGEX.test(compact) && /\d/.test(compact) && compact.length >= 2) {
    return 'partial'
  }
  return null
}

function compareResults(a, b) {
  if (a.priority !== b.priority) return a.priority - b.priority

  // Within fuzzy matches, rank primarily by Fuse score so a strong previous-name
  // match beats a weak current-name match; subRank breaks score ties in favor of current name.
  if (a.priority === MATCH_PRIORITY.fuzzy) {
    const scoreA = a.score ?? 1
    const scoreB = b.score ?? 1
    if (Math.abs(scoreA - scoreB) > 1e-6) return scoreA - scoreB
    if (a.subRank !== b.subRank) return a.subRank - b.subRank
  } else {
    if (a.subRank !== b.subRank) return a.subRank - b.subRank
    const scoreA = a.score ?? 1
    const scoreB = b.score ?? 1
    if (scoreA !== scoreB) return scoreA - scoreB
  }

  const nameOrder = a.company.name.localeCompare(b.company.name)
  if (nameOrder !== 0) return nameOrder

  return a.company.company_number.localeCompare(b.company.company_number)
}

function getPartialSubRank(text, query) {
  if (!text || !query) return 99
  if (text.startsWith(query)) return 0
  if (text.includes(` ${query}`)) return 1
  if (text.includes(query)) return 2
  return 99
}

function bestPartialSubRank(normalizedValue, searchValue, normalizedQuery, searchQuery) {
  const ranks = [
    getPartialSubRank(searchValue, searchQuery),
    getPartialSubRank(normalizedValue, searchQuery),
    getPartialSubRank(normalizedValue, normalizedQuery),
  ]
  return Math.min(...ranks)
}

/**
 * Check exact/partial CIN matches directly (never uses fuzzy matching).
 */
function searchByCin(companies, rawQuery, kind) {
  const compact = compactCinQuery(rawQuery)
  const results = []

  for (const company of companies) {
    const cin = company.normalized_company_number
    if (!cin) continue

    if (cin === compact) {
      results.push({
        company,
        matchType: 'exact_cin',
        matchedField: 'company_number',
        priority: MATCH_PRIORITY.exact_cin,
        subRank: 0,
        score: 0,
        matches: [],
      })
    } else if (kind === 'partial' && cin.includes(compact)) {
      results.push({
        company,
        matchType: 'partial_cin',
        matchedField: 'company_number',
        priority: MATCH_PRIORITY.partial_cin,
        subRank: cin.startsWith(compact) ? 0 : 1,
        score: 0,
        matches: [],
      })
    }
  }

  return results.sort(compareResults)
}

/**
 * Return the helpful empty-state message when a CIN query has no exact or partial match.
 */
export function getCinNotFoundMessage(rawQuery, results) {
  if (typeof rawQuery !== 'string' || !Array.isArray(results) || results.length > 0) {
    return null
  }
  return getCinQueryKind(rawQuery) !== null ? CIN_NOT_FOUND_MESSAGE : null
}

/**
 * Create a reusable search engine over prepared company records.
 *
 * Uses two separate Fuse.js instances (current names and non-blank previous names)
 * and handles CIN lookups separately with exact/partial matching only (no fuzziness).
 * Results are keyed by unique company_number so duplicate company names remain
 * separate entries while each individual record appears at most once.
 */
export function createCompanySearchEngine(companies) {
  const companiesWithOldName = companies.filter((company) => company.has_old_name)

  const currentNameFuse = new Fuse(companies, {
    ...FUSE_BASE_OPTIONS,
    keys: ['search_name'],
  })

  const previousNameFuse = new Fuse(companiesWithOldName, {
    ...FUSE_BASE_OPTIONS,
    keys: ['search_old_name'],
  })

  const sortedAll = [...companies]
    .sort((a, b) => {
      const nameOrder = a.name.localeCompare(b.name)
      if (nameOrder !== 0) return nameOrder
      return a.company_number.localeCompare(b.company_number)
    })
    .map((company) => ({
      company,
      matchType: 'none',
      matchedField: null,
      priority: MATCH_PRIORITY.none,
      subRank: 0,
      score: null,
      matches: [],
    }))

  function upsertResult(resultMap, candidate) {
    const id = candidate.company.company_number
    const existing = resultMap.get(id)
    if (!existing || compareResults(candidate, existing) < 0) {
      resultMap.set(id, candidate)
    }
  }

  function search(rawQuery) {
    if (typeof rawQuery !== 'string' || rawQuery.trim() === '') {
      return sortedAll
    }

    const cinKind = getCinQueryKind(rawQuery)
    if (cinKind !== null) {
      return searchByCin(companies, rawQuery, cinKind)
    }

    const normalizedQuery = normalizeCompanyName(rawQuery)
    const searchQuery = toSearchableCompanyName(rawQuery)
    if (!normalizedQuery || !searchQuery) {
      return []
    }

    const resultMap = new Map()

    // 1. Exact & partial matches (deterministic, before fuzzy fallback)
    for (const company of companies) {
      // Current name exact match
      if (company.normalized_name === normalizedQuery) {
        upsertResult(resultMap, {
          company,
          matchType: 'exact_current',
          matchedField: 'name',
          priority: MATCH_PRIORITY.exact_current,
          subRank: 0,
          score: 0,
          matches: [],
        })
        continue
      }
      if (company.search_name === searchQuery) {
        upsertResult(resultMap, {
          company,
          matchType: 'exact_current',
          matchedField: 'name',
          priority: MATCH_PRIORITY.exact_current,
          subRank: 1,
          score: 0,
          matches: [],
        })
        continue
      }

      // Previous name exact match (skip blank old_name)
      if (company.has_old_name) {
        if (company.normalized_old_name === normalizedQuery) {
          upsertResult(resultMap, {
            company,
            matchType: 'exact_previous',
            matchedField: 'old_name',
            priority: MATCH_PRIORITY.exact_previous,
            subRank: 0,
            score: 0,
            matches: [],
          })
          continue
        }
        if (company.search_old_name === searchQuery) {
          upsertResult(resultMap, {
            company,
            matchType: 'exact_previous',
            matchedField: 'old_name',
            priority: MATCH_PRIORITY.exact_previous,
            subRank: 1,
            score: 0,
            matches: [],
          })
          continue
        }
      }

      // Current name partial match
      const currentPartialRank = bestPartialSubRank(
        company.normalized_name,
        company.search_name,
        normalizedQuery,
        searchQuery
      )
      if (currentPartialRank < 99) {
        upsertResult(resultMap, {
          company,
          matchType: 'partial_current',
          matchedField: 'name',
          priority: MATCH_PRIORITY.partial_current,
          subRank: currentPartialRank,
          score: 0,
          matches: [],
        })
        continue
      }

      // Previous name partial match
      if (company.has_old_name) {
        const previousPartialRank = bestPartialSubRank(
          company.normalized_old_name,
          company.search_old_name,
          normalizedQuery,
          searchQuery
        )
        if (previousPartialRank < 99) {
          upsertResult(resultMap, {
            company,
            matchType: 'partial_previous',
            matchedField: 'old_name',
            priority: MATCH_PRIORITY.partial_previous,
            subRank: previousPartialRank,
            score: 0,
            matches: [],
          })
        }
      }
    }

    // 2. Fuzzy matches via Fuse.js (current names & previous names)
    for (const hit of currentNameFuse.search(searchQuery)) {
      upsertResult(resultMap, {
        company: hit.item,
        matchType: 'fuzzy_current',
        matchedField: 'name',
        priority: MATCH_PRIORITY.fuzzy,
        subRank: 0,
        score: hit.score ?? 1,
        matches: hit.matches ?? [],
      })
    }

    for (const hit of previousNameFuse.search(searchQuery)) {
      upsertResult(resultMap, {
        company: hit.item,
        matchType: 'fuzzy_previous',
        matchedField: 'old_name',
        priority: MATCH_PRIORITY.fuzzy,
        subRank: 1,
        score: hit.score ?? 1,
        matches: hit.matches ?? [],
      })
    }

    return Array.from(resultMap.values()).sort(compareResults)
  }

  return { search, getCinNotFoundMessage }
}
