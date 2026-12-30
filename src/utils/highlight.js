import { normalizeText } from './prepareCompanies.js'

/**
 * Build a punctuation-stripped lowercase string alongside a map from each
 * normalized character index back to its original character index.
 */
function buildNormalizedCharMap(original) {
  let norm = ''
  const map = []
  let lastWasSpace = true

  for (let i = 0; i < original.length; i++) {
    const ch = original[i]
    if (/[a-zA-Z0-9]/.test(ch)) {
      norm += ch.toLowerCase()
      map.push(i)
      lastWasSpace = false
    } else if (!lastWasSpace) {
      norm += ' '
      map.push(i)
      lastWasSpace = true
    }
  }

  if (norm.endsWith(' ')) {
    norm = norm.slice(0, -1)
    map.pop()
  }

  return { norm, map }
}

/**
 * Merge overlapping or directly adjacent [start, end] inclusive ranges.
 */
function mergeRanges(ranges) {
  if (ranges.length <= 1) return ranges
  const sorted = [...ranges].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const merged = [sorted[0]]

  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i]
    const last = merged[merged.length - 1]
    if (start <= last[1] + 1) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }

  return merged
}

/**
 * Slice text into plain and highlighted segments using inclusive [start, end] ranges.
 */
function sliceSegments(text, ranges) {
  if (!ranges.length) return [{ text, highlighted: false }]

  const merged = mergeRanges(ranges)
  const segments = []
  let cursor = 0

  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlighted: false })
    }
    segments.push({ text: text.slice(start, end + 1), highlighted: true })
    cursor = end + 1
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlighted: false })
  }

  return segments
}

function expandTokenVariants(token) {
  if (token === 'pvt' || token === 'private') return ['private', 'pvt']
  if (token === 'ltd' || token === 'limited') return ['limited', 'ltd']
  return [token]
}

/**
 * Compute safe highlight segments for a CIN string matching a CIN query.
 */
export function getCinHighlightSegments(cin, rawQuery) {
  if (typeof cin !== 'string' || typeof rawQuery !== 'string') {
    return [{ text: cin ?? '', highlighted: false }]
  }

  const compact = rawQuery.replace(/[\s,\-_/]+/g, '').toLowerCase()
  if (!compact) return [{ text: cin, highlighted: false }]

  const index = cin.toLowerCase().indexOf(compact)
  if (index === -1) return [{ text: cin, highlighted: false }]

  return sliceSegments(cin, [[index, index + compact.length - 1]])
}

/**
 * Compute safe highlight segments for a company name or previous name.
 * Prefers exact/token matches (including Pvt/Private, Ltd/Limited, and punctuation
 * mapping) and falls back to Fuse.js match indices for fuzzy spelling matches.
 */
export function getTextHighlightSegments(originalText, rawQuery, fuseMatches = []) {
  if (typeof originalText !== 'string' || originalText === '') {
    return [{ text: '', highlighted: false }]
  }

  const normalizedQuery = normalizeText(rawQuery)
  if (!normalizedQuery) return [{ text: originalText, highlighted: false }]

  const { norm, map } = buildNormalizedCharMap(originalText)
  if (!norm) return [{ text: originalText, highlighted: false }]

  const ranges = []

  // 1. Direct normalized substring match
  const exactIdx = norm.indexOf(normalizedQuery)
  if (exactIdx !== -1) {
    const start = map[exactIdx]
    const end = map[exactIdx + normalizedQuery.length - 1]
    if (start !== undefined && end !== undefined) {
      ranges.push([start, end])
    }
  } else {
    // 2. Per-token matching (handles Pvt/Private, Ltd/Limited, and omitted punctuation)
    const tokens = normalizedQuery
      .split(' ')
      .filter((t) => t.length >= 2)

    let hasUnmatchedToken = false

    for (const token of tokens) {
      let tokenMatched = false
      for (const variant of expandTokenVariants(token)) {
        let fromIndex = 0
        while (fromIndex < norm.length) {
          const hit = norm.indexOf(variant, fromIndex)
          if (hit === -1) break
          tokenMatched = true
          const start = map[hit]
          const end = map[hit + variant.length - 1]
          if (start !== undefined && end !== undefined) {
            ranges.push([start, end])
          }
          fromIndex = hit + variant.length
        }
      }
      if (!tokenMatched) {
        hasUnmatchedToken = true
      }
    }

    // 3. Merge Fuse.js indices when no tokens matched or some tokens had typos
    if (
      (ranges.length === 0 || hasUnmatchedToken) &&
      Array.isArray(fuseMatches) &&
      fuseMatches.length > 0
    ) {
      for (const match of fuseMatches) {
        for (const [normStart, normEnd] of match.indices ?? []) {
          // Skip noisy 1-character scatter matches
          if (normEnd - normStart + 1 < 2) continue
          const start = map[normStart]
          const end = map[normEnd]
          if (start !== undefined && end !== undefined && end >= start) {
            ranges.push([start, end])
          }
        }
      }
    }
  }

  return sliceSegments(originalText, ranges)
}
