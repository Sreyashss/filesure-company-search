/**
 * Normalize generic text for case- and punctuation-insensitive matching.
 * Returns null for non-strings, empty strings, or whitespace-only values.
 */
export function normalizeText(value) {
  if (typeof value !== 'string') return null

  const normalized = value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[()[\]{}.,'"`\-_/\\:;!?]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return normalized === '' ? null : normalized
}

/**
 * Normalize a company name while canonicalizing common legal suffix abbreviations
 * (e.g. "Pvt" -> "private", "Ltd" -> "limited").
 * Returns null when the input is blank or missing.
 */
export function normalizeCompanyName(value) {
  const text = normalizeText(value)
  if (!text) return null

  return text
    .replace(/\bpvt\b/g, 'private')
    .replace(/\bltd\b/g, 'limited')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Produce a suffix-stripped searchable company name (drops trailing
 * "private limited" or "limited") so searches match regardless of legal suffix.
 * Falls back to the normalized name if stripping would leave an empty string.
 * Returns null when the input is blank or missing.
 */
export function toSearchableCompanyName(value) {
  const normalized = normalizeCompanyName(value)
  if (!normalized) return null

  const stripped = normalized
    .replace(/(?:^|\s+)(?:private limited|limited)$/, '')
    .trim()

  return stripped === '' ? normalized : stripped
}

/**
 * Return a new company record with all original fields preserved verbatim
 * and separate normalized/searchable fields added for current and previous names.
 */
export function prepareCompanyRecord(company) {
  const normalizedOldName = normalizeCompanyName(company.old_name)
  const searchOldName = toSearchableCompanyName(company.old_name)

  return {
    ...company,
    normalized_company_number: normalizeText(company.company_number),
    normalized_name: normalizeCompanyName(company.name),
    normalized_old_name: normalizedOldName,
    search_name: toSearchableCompanyName(company.name),
    search_old_name: searchOldName,
    has_old_name: normalizedOldName !== null,
    normalized_state: normalizeText(company.state),
    normalized_status: normalizeText(company.status),
  }
}

/**
 * Extract a sorted unique list of non-blank string values for a given field.
 */
export function getUniqueValues(records, field) {
  const values = new Set()

  for (const record of records) {
    const value = record[field]
    if (typeof value === 'string' && value.trim() !== '') {
      values.add(value)
    }
  }

  return Array.from(values).sort((a, b) => a.localeCompare(b))
}

/**
 * Process raw company records into search-ready records and unique filter lists.
 */
export function prepareCompaniesData(rawCompanies) {
  const companies = rawCompanies.map(prepareCompanyRecord)

  return {
    companies,
    filterOptions: {
      states: getUniqueValues(companies, 'state'),
      statuses: getUniqueValues(companies, 'status'),
    },
  }
}
