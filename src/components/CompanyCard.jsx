import HighlightedText from './HighlightedText.jsx'
import {
  formatCompactINR,
  formatCurrencyINR,
  formatIncorporatedDate,
} from '../utils/formatters.js'
import {
  getCinHighlightSegments,
  getTextHighlightSegments,
} from '../utils/highlight.js'

const STATUS_BADGE_STYLES = {
  Active: {
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  Amalgamated: {
    pill: 'bg-sky-50 text-sky-800 border-sky-200',
    dot: 'bg-sky-500',
  },
  'Strike Off': {
    pill: 'bg-rose-50 text-rose-800 border-rose-200',
    dot: 'bg-rose-500',
  },
  'Under Liquidation': {
    pill: 'bg-orange-50 text-orange-800 border-orange-200',
    dot: 'bg-orange-500',
  },
}

const DEFAULT_STATUS_STYLE = {
  pill: 'bg-slate-100 text-slate-700 border-slate-200',
  dot: 'bg-slate-400',
}

const MATCH_BADGE_LABELS = {
  exact_cin: {
    label: 'Exact CIN match',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  partial_cin: {
    label: 'CIN match',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  exact_previous: {
    label: 'Matched previous name',
    className: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  partial_previous: {
    label: 'Matched previous name',
    className: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  fuzzy_current: {
    label: 'Similar match',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  fuzzy_previous: {
    label: 'Similar previous name',
    className: 'bg-violet-50 text-violet-700 border-violet-200',
  },
}

export default function CompanyCard({ result, query, duplicateInfo }) {
  const { company, matchType, matchedField, matches } = result

  const statusStyle = STATUS_BADGE_STYLES[company.status] ?? DEFAULT_STATUS_STYLE
  const matchBadge = MATCH_BADGE_LABELS[matchType] ?? null

  const nameSegments =
    matchedField === 'name'
      ? getTextHighlightSegments(company.name, query, matches)
      : [{ text: company.name, highlighted: false }]

  const oldNameSegments =
    company.old_name && matchedField === 'old_name'
      ? getTextHighlightSegments(company.old_name, query, matches)
      : [{ text: company.old_name ?? '', highlighted: false }]

  const cinSegments =
    matchedField === 'company_number'
      ? getCinHighlightSegments(company.company_number, query)
      : [{ text: company.company_number, highlighted: false }]

  return (
    <article
      className={`rounded-lg border bg-white p-4 shadow-[0_1px_3px_rgba(15,31,61,0.05),0_1px_2px_rgba(15,31,61,0.03)] transition-colors hover:border-blue-300/80 hover:shadow-[0_6px_16px_-6px_rgba(15,31,61,0.10)] sm:p-5 ${
        duplicateInfo
          ? 'border-slate-200/90 border-l-[3px] border-l-amber-500'
          : 'border-slate-200/90'
      }`}
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 space-y-2">
          <h2 className="break-words text-base font-semibold leading-snug tracking-[-0.01em] text-[#0f1f3d]">
            <HighlightedText segments={nameSegments} />
          </h2>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex max-w-full items-center break-all rounded border border-blue-200/70 bg-slate-50/90 px-2 py-0.5 font-mono text-xs font-medium tracking-tight text-slate-800 tabular-nums">
              <span className="sr-only">CIN: </span>
              <HighlightedText segments={cinSegments} />
            </span>

            {duplicateInfo && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/80 bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-3 w-3 shrink-0 text-amber-700"
                >
                  <rect x="2.5" y="5" width="8" height="8" rx="1.2" />
                  <path d="M5.5 5V3.7A1.2 1.2 0 0 1 6.7 2.5h5.6a1.2 1.2 0 0 1 1.2 1.2v5.6a1.2 1.2 0 0 1-1.2 1.2H11" />
                </svg>
                Duplicate name · {duplicateInfo.index} of {duplicateInfo.total}
              </span>
            )}

            {matchBadge && (
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${matchBadge.className}`}
              >
                {matchBadge.label}
              </span>
            )}
          </div>
        </div>

        <span
          className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusStyle.pill}`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
          />
          {company.status}
        </span>
      </div>

      {company.old_name && (
        <p className="mt-3 rounded-md bg-slate-50/90 px-2.5 py-1.5 text-sm text-slate-700 ring-1 ring-inset ring-slate-200/70">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Formerly:{' '}
          </span>
          <span className="break-words">
            <HighlightedText segments={oldNameSegments} />
          </span>
        </p>
      )}

      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-slate-100 pt-3.5 sm:grid-cols-3">
        <div className="min-w-0">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            State
          </dt>
          <dd className="mt-0.5 text-sm font-medium text-slate-900">
            {company.state}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Incorporated
          </dt>
          <dd className="mt-0.5 text-sm font-medium text-slate-900 tabular-nums">
            {formatIncorporatedDate(company.incorporated)}
          </dd>
        </div>

        <div className="col-span-2 min-w-0 sm:col-span-1">
          <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Paid-up Capital
          </dt>
          <dd className="mt-0.5 text-sm font-medium text-slate-900 tabular-nums">
            {formatCurrencyINR(company.paid_up_capital_inr)}
            <span className="ml-1.5 text-xs font-normal text-slate-500">
              ({formatCompactINR(company.paid_up_capital_inr)})
            </span>
          </dd>
        </div>
      </dl>
    </article>
  )
}
