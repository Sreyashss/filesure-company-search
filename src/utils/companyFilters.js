import { normalizeText } from './prepareCompanies.js'

export const DEFAULT_FILTERS = Object.freeze({
  state: '',
  status: '',
})

const FILTER_KEYS = Object.keys(DEFAULT_FILTERS)

/**
 * Normalize a filter value for safe case- and whitespace-insensitive comparison.
 */
function normalizeFilterValue(value) {
  return normalizeText(value) ?? ''
}

/**
 * Return true if at least one filter is active.
 */
export function hasActiveFilters(filters = DEFAULT_FILTERS) {
  return getActiveFilterCount(filters) > 0
}

/**
 * Count how many filters currently have a non-empty value.
 */
export function getActiveFilterCount(filters = DEFAULT_FILTERS) {
  if (!filters || typeof filters !== 'object') return 0
  return FILTER_KEYS.filter((key) => normalizeFilterValue(filters[key]) !== '').length
}

/**
 * Return a new filter object with a single filter cleared, leaving others intact.
 */
export function clearFilter(filters = DEFAULT_FILTERS, filterKey) {
  const next = {
    state: typeof filters?.state === 'string' ? filters.state : '',
    status: typeof filters?.status === 'string' ? filters.status : '',
  }

  if (FILTER_KEYS.includes(filterKey)) {
    next[filterKey] = ''
  }

  return next
}

/**
 * Return a fresh copy of the default (cleared) filter state.
 */
export function resetAllFilters() {
  return { ...DEFAULT_FILTERS }
}

/**
 * Filter ranked search results by state and status using native JavaScript.
 * Preserves existing search ordering and keeps duplicate company records intact.
 */
export function applyCompanyFilters(searchResults, filters = DEFAULT_FILTERS) {
  if (!Array.isArray(searchResults) || searchResults.length === 0) {
    return []
  }

  const stateFilter = normalizeFilterValue(filters?.state)
  const statusFilter = normalizeFilterValue(filters?.status)

  if (!stateFilter && !statusFilter) {
    return searchResults
  }

  return searchResults.filter((result) => {
    const company = result.company
    if (!company) return false

    if (stateFilter) {
      const companyState =
        company.normalized_state ?? normalizeFilterValue(company.state)
      if (companyState !== stateFilter) return false
    }

    if (statusFilter) {
      const companyStatus =
        company.normalized_status ?? normalizeFilterValue(company.status)
      if (companyStatus !== statusFilter) return false
    }

    return true
  })
}

/**
 * Build a concise empty-state message for the current query and filter combination.
 */
export function getEmptyResultsMessage({
  query,
  searchEngine,
  searchResults,
  filteredResults,
  filters,
}) {
  if (filteredResults.length > 0) return null

  // Preserve the dedicated CIN not-found message when a CIN search itself had 0 hits.
  if (searchEngine?.getCinNotFoundMessage) {
    const cinMessage = searchEngine.getCinNotFoundMessage(query, searchResults)
    if (cinMessage) return cinMessage
  }

  const hasQuery = typeof query === 'string' && query.trim() !== ''
  const filtersActive = hasActiveFilters(filters)

  if (hasQuery && filtersActive) {
    return 'No companies match your search and selected filters.'
  }
  if (filtersActive) {
    return 'No companies match the selected filters.'
  }
  if (hasQuery) {
    return 'No companies match your search.'
  }

  return 'No companies available.'
}

/**
 * Run search followed by state/status filtering and return results with metadata.
 */
export function searchAndFilterCompanies(
  searchEngine,
  query = '',
  filters = DEFAULT_FILTERS
) {
  const searchResults = searchEngine.search(query)
  const filteredResults = applyCompanyFilters(searchResults, filters)
  const activeFilterCount = getActiveFilterCount(filters)
  const emptyMessage = getEmptyResultsMessage({
    query,
    searchEngine,
    searchResults,
    filteredResults,
    filters,
  })

  return {
    results: filteredResults,
    totalBeforeFilters: searchResults.length,
    activeFilterCount,
    emptyMessage,
  }
}
