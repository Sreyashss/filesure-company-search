import Fuse from 'fuse.js'
import {
  normalizeCompanyName,
  toSearchableCompanyName,
} from './prepareCompanies.js'

export const MAX_QUERY_LENGTH = 120

export const EXAMPLE_QUERIES = [
  'Manthan Logistics',
  'Everline Foods',
  'Chndika Textles',
  'U63241UP2023PTC100000',
]

const FULL_CIN_REGEX = /^[lu]\d{5}[a-z]{2}\d{4}[a-z]{3}\d{6}$/
const ALPHANUMERIC_REGEX = /^[a-z0-9]+$/
const CIN_TYPE_CODES = new Set(['ptc', 'plc'])
const HAS_ALPHANUMERIC_REGEX = /[a-zA-Z0-9]/

function isCinQuery(rawQuery) {
  const compact = rawQuery.replace(/[\s,\-_/]+/g, '').toLowerCase()
  if (!compact) return false
  if (FULL_CIN_REGEX.test(compact) || CIN_TYPE_CODES.has(compact)) return true
  return ALPHANUMERIC_REGEX.test(compact) && /\d/.test(compact) && compact.length >= 2
}

/**
 * Strip trailing legal suffix for clean "Did you mean" display labels.
 */
function toDisplayBaseName(name) {
  if (typeof name !== 'string') return ''
  return name
    .replace(/\s+(?:Private Limited|Pvt\.?\s*Ltd\.?|Limited|Ltd\.?)$/i, '')
    .trim()
}

/**
 * Validate search input for very long or unusual (symbol/emoji-only) queries.
 * Returns null when the query is valid to execute normally.
 */
export function getQueryIssue(rawQuery) {
  if (typeof rawQuery !== 'string') return null
  const trimmed = rawQuery.trim()
  if (trimmed === '') return null

  if (trimmed.length > MAX_QUERY_LENGTH) {
    return {
      type: 'too_long',
      message: `Your search query is too long (maximum ${MAX_QUERY_LENGTH} characters). Please shorten it and try again.`,
    }
  }

  if (!HAS_ALPHANUMERIC_REGEX.test(trimmed)) {
    return {
      type: 'unusual',
      message:
        'Please enter letters or numbers to search by company name, previous name, or CIN.',
    }
  }

  return null
}

/**
 * Create a gentle spelling suggestion helper over unique current and previous
 * company base names (never runs for CIN queries).
 */
export function createSpellingSuggester(companies) {
  const uniqueMap = new Map()

  function addName(rawName) {
    const searchKey = toSearchableCompanyName(rawName)
    if (!searchKey || uniqueMap.has(searchKey)) return
    const label = toDisplayBaseName(rawName) || rawName.trim()
    uniqueMap.set(searchKey, { searchKey, label })
  }

  for (const company of companies) {
    addName(company.name)
    if (company.has_old_name && company.old_name) {
      addName(company.old_name)
    }
  }

  const entries = Array.from(uniqueMap.values())

  const fuse = new Fuse(entries, {
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.45,
    distance: 100,
    minMatchCharLength: 2,
    keys: ['searchKey'],
  })

  function suggest(rawQuery, { limit = 3 } = {}) {
    if (typeof rawQuery !== 'string') return []
    const trimmed = rawQuery.trim()
    if (trimmed.length < 3 || trimmed.length > MAX_QUERY_LENGTH) return []
    if (!HAS_ALPHANUMERIC_REGEX.test(trimmed) || isCinQuery(trimmed)) return []

    const searchQuery =
      toSearchableCompanyName(trimmed) ?? normalizeCompanyName(trimmed)
    if (!searchQuery || searchQuery.length < 3) return []

    const results = []
    const seen = new Set()

    for (const hit of fuse.search(searchQuery)) {
      if ((hit.score ?? 1) > 0.48) continue
      const { searchKey, label } = hit.item
      if (searchKey === searchQuery) continue
      if (seen.has(label.toLowerCase())) continue
      seen.add(label.toLowerCase())
      results.push(label)
      if (results.length >= limit) break
    }

    return results
  }

  return { suggest }
}
