# FileSure Company Search

A fast, client-side Indian company search application built for the FileSure AI Builder Intern assignment. It searches **600 fictional company records** entirely in browser memory—no backend required—using **Fuse.js** for fuzzy matching and **native JavaScript** for filtering, ranking, and data preparation.

---

## Live Demo

Deployed on Vercel: [https://filesure-company-search-indol.vercel.app/](https://filesure-company-search-indol.vercel.app/)

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI Library | React (`^19.3.1`) |
| Build Tool | Vite (`^8.4.6`) |
| Language | JavaScript (ES Modules) |
| Styling | Tailwind CSS v4 (`^4.3.5` via `@tailwindcss/vite`) |
| Fuzzy Search | Fuse.js (`^7.5.0`) |
| Filtering & Normalization | Native JavaScript |

---

## Key Features & Functionalities

- **Multi-field ranked search:** Searches current company names (`name`), previous company names (`old_name`), and CINs (`company_number`) with deterministic tie-breaking.
- **Exact, partial & typo-tolerant matching:** Handles abbreviations and punctuation differences (`Pvt Ltd` / `Pvt. Ltd.` / `Private Limited`, `(India)` vs `India`) while keeping original display names unchanged.
- **Dedicated non-fuzzy CIN search:** Matches full and partial CINs (including `PTC` / `PLC` type codes) while stripping spaces, commas, hyphens, underscores, and slashes. Never applies fuzzy matching to CINs—unmatched CINs display `"No exact CIN match found. Please check the company number."` with no spelling suggestions.
- **Duplicate preservation & disambiguation:** Keeps all duplicate company names as separate entries keyed by unique `company_number`, highlighting them with an amber accent border, `Duplicate name · X of Y` badge, and summary notice.
- **Combined filtering:** Filter by **State** (10 states) and **Status** (4 statuses) individually or together using native JavaScript, with active filter chips, single-filter clear buttons, `Reset all filters`, and `Clear all`.
- **Smart term highlighting:** Safely highlights matched terms via `<mark>` elements—covering exact matches, `Pvt`/`Private` and `Ltd`/`Limited` equivalents, punctuation-mapped text, partial/separated CINs, and mixed exact + typo Fuse.js matches.
- **Spelling suggestions & edge-case handling:** Offers up to 3 clickable `"Did you mean:"` suggestions for misspelled non-CIN queries, validates overly long (`> 120` chars) and symbol/emoji-only queries, uses `useDeferredValue` for responsive updates, and wraps the app in an `ErrorBoundary`.
- **Browse mode & clean UX:** Starts with a guided empty state (example chips + `Browse all 600 companies` with a `Back to search` control) and formats dates in UTC and capital in Indian numbering (`₹1,42,00,000` / `₹1.42 Cr`).
- **Responsive corporate UI:** Subtle navy, indigo, and soft-blue palette designed for CAs, lawyers, and business owners across desktop, tablet, and mobile viewports.

---

## Dataset Overview

Source data (`companies.csv` → `src/data/companies.json`) contains **600 records** and **7 fields** (`company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, `paid_up_capital_inr`):

- **Unique CINs:** 600 (all unlisted `U`-prefix; `506` `PTC` Private, `94` `PLC` Public)
- **Unique current names:** 424 (`132` exact duplicate name groups covering `308` rows)
- **Previous names (`old_name`):** 90 populated strings, 510 stored as `null` (`30` overlap with another company's current name)
- **States (10):** Delhi, Gujarat, Karnataka, Kerala, Maharashtra, Rajasthan, Tamil Nadu, Telangana, Uttar Pradesh, West Bengal
- **Statuses (4):** Active (`339`), Amalgamated (`91`), Strike Off (`85`), Under Liquidation (`85`)
- **Incorporation dates:** `1985-01-05` to `2024-12-17` (ISO `YYYY-MM-DD`)
- **Paid-up capital:** Numeric INR integers from `₹2 L` to `₹4.99 Cr`

---

## Architecture & Data Flow

All data preparation, search indexing, filtering, suggestion generation, highlighting, and formatting live in focused utility modules outside `App.jsx`:

```mermaid
flowchart LR
  JSON["src/data/companies.json"] --> Prep["prepareCompanies.js"]
  Prep --> Engine["companySearch.js (Fuse.js + CIN)"]
  Prep --> Suggest["suggestions.js (Typo & Validation)"]
  Engine --> Filter["companyFilters.js (Native JS)"]
  Filter --> UI["App.jsx"]
  Suggest --> UI
  UI --> Card["CompanyCard.jsx + HighlightedText.jsx"]
  HL["highlight.js & formatters.js"] --> Card
```

### Search Priority Order

| Priority | Match Type | Notes |
| --- | --- | --- |
| `0` | `exact_cin` | Exact CIN match (case- and separator-insensitive, non-fuzzy) |
| `1` | `exact_current` | Full normalized match before suffix-stripped match |
| `2` | `exact_previous` | Exact match on non-blank `old_name` |
| `3` | `partial_cin` | Prefix before substring match (includes `PTC` / `PLC`) |
| `4` | `partial_current` | Prefix → word-boundary → substring |
| `5` | `partial_previous` | Prefix → word-boundary → substring on `old_name` |
| `6` | `fuzzy` | Fuse.js (`threshold: 0.3`) ordered by score; current names win ties |
| `99` | `none` | Empty query browse view sorted by `name`, then `company_number` |

Every individual record appears at most once (keyed by `company_number`) at its highest-priority match, and ties break deterministically by `name` then `company_number`.

---

## Project Structure

```text
FileSure-Company-Search/
├── companies.csv                  # Original source dataset (preserved unchanged)
├── index.html                     # HTML entry point & metadata
├── package.json                   # Scripts and dependencies
├── vite.config.js                 # Vite + React + Tailwind v4 configuration
└── src/
    ├── main.jsx                   # React root wrapped with ErrorBoundary
    ├── index.css                  # Tailwind import, subtle gradient background & search CSS
    ├── App.jsx                    # Main UI layout, state, controls, and UX states
    ├── data/
    │   └── companies.json         # Typed JSON dataset (600 records)
    ├── components/
    │   ├── CompanyCard.jsx        # Result card with status, CIN, duplicate & previous-name UI
    │   ├── ErrorBoundary.jsx      # Runtime error fallback screen
    │   └── HighlightedText.jsx    # Safe <mark>-based text highlighter
    └── utils/
        ├── prepareCompanies.js    # Text normalization, suffix handling & filter option lists
        ├── companySearch.js       # Dual Fuse.js indexes, CIN matcher & priority ranking
        ├── companyFilters.js      # Native JS state/status filtering & empty-state messages
        ├── suggestions.js         # Query validation (>120 chars / symbols) & typo suggester
        ├── highlight.js           # Exact, token, CIN & Fuse.js highlight range builder
        └── formatters.js          # INR (en-IN / Cr / L) & UTC date formatters
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

---

## Notes

- The included dataset is fictional and processed entirely client-side.
- No extra dependencies beyond React, Vite, Tailwind CSS, and Fuse.js are used.
