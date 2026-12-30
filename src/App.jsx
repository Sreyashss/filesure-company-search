import { useDeferredValue, useMemo, useState } from 'react'
import rawCompanies from './data/companies.json'
import CompanyCard from './components/CompanyCard.jsx'
import { prepareCompaniesData } from './utils/prepareCompanies.js'
import {
  CIN_NOT_FOUND_MESSAGE,
  MATCH_PRIORITY,
  createCompanySearchEngine,
} from './utils/companySearch.js'
import {
  clearFilter,
  hasActiveFilters,
  resetAllFilters,
  searchAndFilterCompanies,
} from './utils/companyFilters.js'
import {
  EXAMPLE_QUERIES,
  MAX_QUERY_LENGTH,
  createSpellingSuggester,
  getQueryIssue,
} from './utils/suggestions.js'

let initData = null
let initError = null

try {
  if (!Array.isArray(rawCompanies) || rawCompanies.length === 0) {
    throw new Error('Company dataset is empty or unavailable.')
  }
  const { companies, filterOptions } = prepareCompaniesData(rawCompanies)
  initData = {
    companies,
    filterOptions,
    searchEngine: createCompanySearchEngine(companies),
    suggester: createSpellingSuggester(companies),
  }
} catch (error) {
  initError =
    error instanceof Error
      ? error.message
      : 'Unable to load company data. Please reload the page.'
}

function SelectChevron() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
    >
      <path d="M4 6l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function App() {
  const [query, setQuery] = useState('')
  const [filters, setFilters] = useState(() => resetAllFilters())
  const [browsingAll, setBrowsingAll] = useState(false)

  const deferredQuery = useDeferredValue(query)
  const isUpdating = query !== deferredQuery

  const hasQuery = deferredQuery.trim() !== ''
  const filtersActive = hasActiveFilters(filters)
  const queryIssue = useMemo(
    () => getQueryIssue(deferredQuery),
    [deferredQuery]
  )

  const shouldShowInitialEmpty = !hasQuery && !filtersActive && !browsingAll

  const searchOutcome = useMemo(() => {
    if (!initData || shouldShowInitialEmpty || queryIssue) {
      return {
        results: [],
        totalBeforeFilters: 0,
        activeFilterCount: 0,
        emptyMessage: null,
      }
    }
    return searchAndFilterCompanies(initData.searchEngine, deferredQuery, filters)
  }, [deferredQuery, filters, queryIssue, shouldShowInitialEmpty])

  const { results, totalBeforeFilters, activeFilterCount, emptyMessage } =
    searchOutcome

  const isFuzzyOnly =
    hasQuery &&
    results.length > 0 &&
    results[0].priority === MATCH_PRIORITY.fuzzy

  const suggestions = useMemo(() => {
    if (!initData || !hasQuery || queryIssue) return []
    if (results.length === 0 || isFuzzyOnly) {
      return initData.suggester.suggest(deferredQuery, { limit: 3 })
    }
    return []
  }, [deferredQuery, hasQuery, isFuzzyOnly, queryIssue, results.length])

  // Track exact duplicate names within the current result set for clear disambiguation.
  const duplicateMeta = useMemo(() => {
    const counts = new Map()
    for (const { company } of results) {
      counts.set(company.name, (counts.get(company.name) ?? 0) + 1)
    }

    const seen = new Map()
    const perCin = new Map()
    let duplicateGroupCount = 0

    for (const total of counts.values()) {
      if (total > 1) duplicateGroupCount += 1
    }

    for (const { company } of results) {
      const total = counts.get(company.name)
      if (total > 1) {
        const index = (seen.get(company.name) ?? 0) + 1
        seen.set(company.name, index)
        perCin.set(company.company_number, { index, total })
      }
    }

    return { perCin, duplicateGroupCount }
  }, [results])

  if (initError || !initData) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 text-slate-900">
        <div className="w-full max-w-md rounded-lg border border-rose-200 bg-white p-6 text-center shadow-[0_6px_20px_-6px_rgba(15,31,61,0.12)]">
          <h1 className="text-lg font-semibold tracking-tight text-[#0f1f3d]">
            Unable to load company data
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {initError ?? 'Please reload the page and try again.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex h-9 items-center rounded-md bg-gradient-to-r from-[#162a52] to-[#283c82] px-4 text-sm font-medium text-white shadow-xs transition-colors hover:from-[#102040] hover:to-[#213370] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/35"
          >
            Reload page
          </button>
        </div>
      </div>
    )
  }

  const { companies, filterOptions } = initData
  const currentHasQuery = query.trim() !== ''
  const currentQueryTooLong = query.trim().length > MAX_QUERY_LENGTH
  const isCinNotFound = emptyMessage === CIN_NOT_FOUND_MESSAGE

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  function handleClearSearch() {
    setQuery('')
  }

  function handleClearFilter(key) {
    setFilters((prev) => clearFilter(prev, key))
  }

  function handleResetFilters() {
    setFilters(resetAllFilters())
  }

  function handleClearAll() {
    setQuery('')
    setFilters(resetAllFilters())
    setBrowsingAll(false)
  }

  return (
    <div className="flex min-h-screen flex-col text-slate-900">
      <header className="border-b border-indigo-950/30 bg-gradient-to-r from-[#0f1f3d] via-[#172b54] to-[#233876] shadow-xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white/12 text-xs font-semibold tracking-wider text-white ring-1 ring-inset ring-white/25"
            >
              FS
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-semibold leading-tight tracking-[-0.02em] text-white sm:text-xl">
                FileSure Company Search
              </h1>
              <p className="mt-0.5 text-xs text-blue-100/85 sm:text-sm">
                Indian company directory · Search by current name, previous
                name, or CIN
              </p>
            </div>
          </div>

          <span className="hidden shrink-0 items-center rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-50 tabular-nums sm:inline-flex">
            {companies.length} records
          </span>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-6">
        <search
          aria-label="Search and filter companies"
          className="relative overflow-hidden rounded-lg border border-blue-200/80 bg-white/95 p-4 shadow-[0_8px_24px_-8px_rgba(15,31,61,0.14),0_2px_6px_-2px_rgba(30,58,138,0.06)] backdrop-blur-xs sm:p-5"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0f1f3d] via-indigo-600 to-sky-500"
          />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-12">
            <div className="sm:col-span-2 md:col-span-6">
              <label
                htmlFor="company-search"
                className="block text-xs font-semibold text-slate-700"
              >
                Company name, previous name, or CIN
              </label>
              <div className="relative mt-1.5">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                >
                  <circle cx="9" cy="9" r="6" />
                  <path d="M13.5 13.5L17.5 17.5" strokeLinecap="round" />
                </svg>
                <input
                  id="company-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-invalid={currentQueryTooLong}
                  aria-describedby={
                    currentQueryTooLong ? 'search-query-hint' : undefined
                  }
                  placeholder="e.g. Manthan Logistics, Everline Foods, U63241..."
                  className={`h-10 w-full rounded-md border bg-white pl-9 pr-9 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus-visible:ring-2 ${
                    currentQueryTooLong
                      ? 'border-amber-400 hover:border-amber-500 focus-visible:border-amber-500 focus-visible:ring-amber-500/20'
                      : 'border-slate-300 hover:border-blue-400 focus-visible:border-indigo-600 focus-visible:ring-indigo-600/15'
                  }`}
                />
                {query !== '' && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Clear search"
                    className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      className="h-3.5 w-3.5"
                    >
                      <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
                    </svg>
                  </button>
                )}
              </div>
              {currentQueryTooLong && (
                <p
                  id="search-query-hint"
                  className="mt-1.5 text-xs text-amber-800"
                >
                  {query.trim().length} / {MAX_QUERY_LENGTH} characters — please
                  shorten your query.
                </p>
              )}
            </div>

            <div className="sm:col-span-1 md:col-span-3">
              <label
                htmlFor="state-filter"
                className="block text-xs font-semibold text-slate-700"
              >
                State
              </label>
              <div className="relative mt-1.5">
                <select
                  id="state-filter"
                  value={filters.state}
                  onChange={(e) => handleFilterChange('state', e.target.value)}
                  className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white pl-3 pr-9 text-sm text-slate-900 transition-colors hover:border-blue-400 focus:outline-none focus-visible:border-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/15"
                >
                  <option value="">All states</option>
                  {filterOptions.states.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>

            <div className="sm:col-span-1 md:col-span-3">
              <label
                htmlFor="status-filter"
                className="block text-xs font-semibold text-slate-700"
              >
                Status
              </label>
              <div className="relative mt-1.5">
                <select
                  id="status-filter"
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="h-10 w-full appearance-none rounded-md border border-slate-300 bg-white pl-3 pr-9 text-sm text-slate-900 transition-colors hover:border-blue-400 focus:outline-none focus-visible:border-indigo-600 focus-visible:ring-2 focus-visible:ring-indigo-600/15"
                >
                  <option value="">All statuses</option>
                  {filterOptions.statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            </div>
          </div>

          {filtersActive && (
            <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <span className="text-xs font-medium text-slate-500">
                Active filters ({activeFilterCount}):
              </span>

              {filters.state !== '' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 py-0.5 pl-2.5 pr-1 text-xs font-medium text-indigo-800">
                  State: {filters.state}
                  <button
                    type="button"
                    onClick={() => handleClearFilter('state')}
                    aria-label="Clear state filter"
                    className="rounded-full p-0.5 text-indigo-600 transition-colors hover:bg-indigo-100 hover:text-indigo-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-3 w-3"
                    >
                      <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
                    </svg>
                  </button>
                </span>
              )}

              {filters.status !== '' && (
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 py-0.5 pl-2.5 pr-1 text-xs font-medium text-indigo-800">
                  Status: {filters.status}
                  <button
                    type="button"
                    onClick={() => handleClearFilter('status')}
                    aria-label="Clear status filter"
                    className="rounded-full p-0.5 text-indigo-600 transition-colors hover:bg-indigo-100 hover:text-indigo-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/30"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 16 16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-3 w-3"
                    >
                      <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
                    </svg>
                  </button>
                </span>
              )}

              <div className="ml-auto flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="rounded text-xs font-medium text-slate-600 underline underline-offset-2 transition-colors hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
                >
                  Reset all filters
                </button>
                {currentHasQuery && (
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="rounded text-xs font-semibold text-indigo-700 underline underline-offset-2 transition-colors hover:text-indigo-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>
          )}
        </search>

        {shouldShowInitialEmpty ? (
          <section
            aria-label="Start searching"
            className="mt-6 rounded-lg border border-blue-200/75 bg-white/90 px-5 py-12 text-center shadow-[0_2px_10px_-4px_rgba(15,31,61,0.07)] sm:px-8"
          >
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-blue-200/80 bg-gradient-to-br from-blue-50 to-indigo-100/70 text-indigo-700">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-5 w-5"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M16.5 16.5L21 21" strokeLinecap="round" />
              </svg>
            </div>
            <h2 className="mt-3.5 text-base font-semibold tracking-tight text-[#0f1f3d]">
              Search Indian company records
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
              Enter a company name, previous name, or CIN above — or select a
              state or status filter to explore the directory.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-medium text-slate-500">Try:</span>
              {EXAMPLE_QUERIES.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setQuery(example)}
                  className="rounded-full border border-blue-200/80 bg-blue-50/70 px-3 py-1 text-xs font-medium text-[#172b54] transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
                >
                  {example}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setBrowsingAll(true)}
              className="mt-6 inline-flex h-9 items-center rounded-md border border-blue-200 bg-white px-4 text-xs font-semibold text-[#172b54] shadow-[0_1px_2px_rgba(15,31,61,0.04)] transition-colors hover:border-blue-300 hover:bg-blue-50/60 hover:text-[#0f1f3d] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
            >
              Browse all {companies.length} companies
            </button>
          </section>
        ) : queryIssue ? (
          <section
            aria-live="polite"
            className="mt-6 rounded-lg border border-amber-200 bg-amber-50/70 px-5 py-10 text-center sm:px-8"
          >
            <p className="text-sm font-medium text-amber-900">
              {queryIssue.message}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleClearSearch}
                className="inline-flex h-9 items-center rounded-md border border-amber-300 bg-white px-3.5 text-xs font-medium text-amber-900 transition-colors hover:bg-amber-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/30"
              >
                Clear search
              </button>
              {filtersActive && (
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
                >
                  Clear search &amp; filters
                </button>
              )}
            </div>
          </section>
        ) : (
          <>
            <div
              aria-live="polite"
              className="mt-5 flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="text-sm text-slate-600">
                {isUpdating ? (
                  <span className="text-slate-500">Updating results…</span>
                ) : filtersActive && hasQuery ? (
                  <>
                    Showing{' '}
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {results.length}
                    </span>{' '}
                    of{' '}
                    <span className="font-medium text-slate-800 tabular-nums">
                      {totalBeforeFilters}
                    </span>{' '}
                    matching{' '}
                    {totalBeforeFilters === 1 ? 'company' : 'companies'}
                  </>
                ) : (
                  <>
                    Showing{' '}
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {results.length}
                    </span>{' '}
                    {results.length === 1 ? 'company' : 'companies'}
                  </>
                )}
              </p>

              {!isUpdating &&
                (duplicateMeta.duplicateGroupCount > 0 ||
                  (browsingAll && !hasQuery && !filtersActive)) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {duplicateMeta.duplicateGroupCount > 0 && (
                      <p className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-amber-500"
                        />
                        {duplicateMeta.duplicateGroupCount}{' '}
                        {duplicateMeta.duplicateGroupCount === 1
                          ? 'name appears'
                          : 'names appear'}{' '}
                        multiple times — compare CINs to distinguish
                      </p>
                    )}

                    {browsingAll && !hasQuery && !filtersActive && (
                      <button
                        type="button"
                        onClick={handleClearAll}
                        className="rounded text-xs font-semibold text-indigo-700 underline underline-offset-2 transition-colors hover:text-indigo-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
                      >
                        Back to search
                      </button>
                    )}
                  </div>
                )}
            </div>

            {isFuzzyOnly && (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-md border border-blue-200/80 bg-blue-50/55 px-3.5 py-2.5 text-xs text-slate-700">
                <span>
                  No exact matches for{' '}
                  <span className="font-semibold text-slate-900">
                    &ldquo;{deferredQuery.trim()}&rdquo;
                  </span>{' '}
                  — showing closest matches.
                </span>
                {suggestions.length > 0 && (
                  <span className="inline-flex flex-wrap items-center gap-1.5">
                    <span className="text-slate-500">Did you mean:</span>
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setQuery(suggestion)}
                        className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-medium text-indigo-700 transition-colors hover:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </span>
                )}
              </div>
            )}

            <section
              aria-label="Search results"
              aria-busy={isUpdating}
              className={`mt-3 transition-opacity ${
                isUpdating ? 'opacity-60' : 'opacity-100'
              }`}
            >
              {results.length > 0 ? (
                <ul className="space-y-3">
                  {results.map((result) => (
                    <li key={result.company.company_number}>
                      <CompanyCard
                        result={result}
                        query={deferredQuery}
                        duplicateInfo={
                          duplicateMeta.perCin.get(
                            result.company.company_number
                          ) ?? null
                        }
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-lg border border-blue-200/75 bg-white/95 px-5 py-12 text-center shadow-[0_2px_10px_-4px_rgba(15,31,61,0.06)] sm:px-8">
                  <p className="text-sm font-semibold text-[#0f1f3d]">
                    {emptyMessage}
                  </p>
                  <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500">
                    {isCinNotFound
                      ? 'Verify the 21-character company number (e.g. U63241UP2023PTC100000) or clear any active filters.'
                      : 'Try checking your spelling, searching with fewer words, or clearing any active filters.'}
                  </p>

                  {suggestions.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                      <span className="text-xs font-medium text-slate-600">
                        Did you mean:
                      </span>
                      {suggestions.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setQuery(suggestion)}
                          className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    {hasQuery && (
                      <button
                        type="button"
                        onClick={handleClearSearch}
                        className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
                      >
                        Clear search
                      </button>
                    )}
                    {filtersActive && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="inline-flex h-9 items-center rounded-md border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/25"
                      >
                        Reset all filters
                      </button>
                    )}
                    {hasQuery && filtersActive && (
                      <button
                        type="button"
                        onClick={handleClearAll}
                        className="inline-flex h-9 items-center rounded-md bg-gradient-to-r from-[#162a52] to-[#283c82] px-3.5 text-xs font-medium text-white shadow-xs transition-colors hover:from-[#102040] hover:to-[#213370] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600/35"
                      >
                        Clear search &amp; filters
                      </button>
                    )}
                  </div>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="mt-8 border-t border-blue-200/60 bg-white/75">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>FileSure Company Search · Fictional company dataset</span>
          <span>All searches and filters run locally in your browser.</span>
        </div>
      </footer>
    </div>
  )
}
