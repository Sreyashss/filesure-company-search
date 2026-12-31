# FileSure(1)

**User:** Anonymous  
**Created:** 12/30/2026 16:03:02  
**Updated:** 12/31/2026 13:40:37  
**Exported:** 12/31/2026 13:45:46  
**Link:** [https://chatgpt.com/c/6b34dddd-d9f0-83ee-8216-27d6f7efd664](https://chatgpt.com/c/6b34dddd-d9f0-83ee-8216-27d6f7efd664)  

## Prompt:
12/30/2026, 4:04:49 PM

I am working on  a technical take-home assignment  for the FileSure company ,

The task: Build a company search

Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

- Find companies by name, old name or company number, even with a spelling mistake
- Show enough to tell two similar companies apart
- Filter by state and status
- Make it clear when nothing matches, and what to try next

So first :

Analyze this attached data and provide me with all the useful insights on it for me to understand the data better

Provide me just till here in short next task i will give later

[Attachment: companies(1).csv]

## Response:
12/30/2026, 4:04:58 PM · gpt-6

> **Inspecting company dataset structure**
>
>
> ****
>
> 
>
> **Inspected company dataset structure, quality, and metadata patterns**
>
> 
>
> Worked for 12s

# 1\. Dataset Analysis - FileSure Company Search

I analysed the uploaded `companies(1).csv` file containing all 600 company records.

## 1\. Overall dataset structure

# 600

Total company records

# 7

Columns / attributes

# 424

Unique current company names

# 10

States represented

The dataset contains these seven columns\:

| Column | Description |
|--------|--------|
| `company_number` | Unique company registration identifier |
| `name` | Current company name |
| `old_name` | Previously registered company name |
| `state` | Registered state |
| `incorporated` | Date of incorporation |
| `status` | Current company status |
| `paid_up_capital_inr` | Paid-up capital in INR |

**Important\:** There are no missing values in the mandatory fields. Only `old_name` has missing values.

## 2\. Company name analysis

This is particularly important because company-name searching is the primary functionality of the assignment.

- 600 total records.
- 424 unique current company names.
- 132 company names appear more than once.
- 308 records belong to these repeated-name groups.

This means approximately 51.3% of the records have a current company name that appears elsewhere in the dataset.

**Example\:**

The name `Aarohan Agro Private Limited` appears for two different companies\:

| Attribute | Company 1 | Company 2 |
|--------|--------|--------|
| State | Maharashtra | Telangana |
| Status | Active | Amalgamated |
| Incorporated | 2007 | 1996 |
| Company number | Different | Different |

This is a major design consideration: **searching by company name alone is not sufficient to identify the correct company.**

The results must display distinguishing information.

## 3\. Old company names

# 90

Records with old names

# 510

Records without old names

- 86 distinct old names are present.
- Four old-name values appear more than once.
- Some old company names also appear as current names of other companies.

**Implication\:** Searching must check both `name` and `old_name`\.

For example, searching for a company's previous name should still return its current record.

Also, old-name matches should be clearly labelled as previous names rather than current names.

## 4\. State distribution

There are 10 states represented.

- Highest: Uttar Pradesh and Delhi, 70 each.
- Lowest: Telangana, 45.
- All 10 states have a reasonable representation.

This makes state filtering an important feature to implement.

## 5\. Company status distribution

There are four distinct company statuses.

| Status | Records | Percentage |
|--------|--------|--------|
| Active | 339 | 56.5% |
| Amalgamated | 91 | 15.2% |
| Strike Off | 85 | 14.2% |
| Under Liquidation | 85 | 14.2% |

**Implication\:** Status filtering should support all four values, not just Active and Inactive.

## 6\. Incorporation dates

The incorporation dates cover\:

- Earliest: 5 January 1985.
- Latest: 17 December 2024.
- Total distinct incorporation dates: 584.
- 32 records share their incorporation date with another record.

The dataset therefore covers approximately 40 years of company registrations.

The date should ideally be displayed in a readable format, such as `22 July 2015`, rather than the raw CSV format `2015-07-22`\.

## 7\. Paid-up capital

The paid-up capital field contains numerical values in INR.

| Metric | Value |
|--------|--------|
| Minimum | ₹2 lakh |
| Maximum | ₹4.99 crore |
| Average | ₹2.38 crore |
| Median | ₹2.33 crore |

This field can help users distinguish companies with similar names.

For example, displaying paid-up capital alongside incorporation date and state provides additional identifying information.

## 8\. Company registration number structure

All 600 company numbers follow a consistent 21-character format.

Example\:

`U63241UP2023PTC100000`

The identifier can be broken down into\:

| Component | Example | Meaning |
|--------|--------|--------|
| First character | U | Initial identifier |
| Next 5 digits | 63241 | Activity/classification code |
| Next 2 letters | UP | State code |
| Next 4 digits | 2023 | Registration year |
| Next 3 letters | PTC | Company type code |
| Last 6 digits | 100000 | Registration number |

The state codes correspond to the states in the dataset.

For example\:

- UP - Uttar Pradesh
- MH - Maharashtra
- DL - Delhi
- KA - Karnataka
- GJ - Gujarat
- TN - Tamil Nadu
- WB - West Bengal
- RJ - Rajasthan
- KL - Kerala
- TG - Telangana

All records follow the same structural pattern, and all company numbers are unique.

---

## 9\. Most important findings for the assignment

Based on the actual dataset, these are the key technical considerations\:

| Finding | What it means for development |
|--------|--------|
| 176 repeated-name records beyond unique names | Must support multiple results with identical names |
| 90 records have old names | Search must include previous names |
| 29 old-name values also occur as current names | Must distinguish current-name and old-name matches |
| Company numbers are unique | Can be used as an exact identifier |
| Company names can be similar or identical | Fuzzy matching and good result presentation are essential |
| 10 states | Provide state filtering |
| 4 statuses | Provide status filtering |
| No missing mandatory fields | Data handling is relatively straightforward |

### My conclusion

The dataset is relatively clean and structured, but the main challenge is **accurate company identification rather than simply retrieving matching text**\.

Three situations will be particularly important when developing the search\:

1. **Spelling mistakes\:** A user searches `Aarohan Agroo` instead of `Aarohan Agro`\.
2. **Similar or identical names\:** Multiple companies share the same or nearly identical names.
3. **Previous company names\:** A user searches using a company's old registered name.

Your search implementation needs to handle all three without confusing users or hiding relevant results.

*This analysis is based entirely on the uploaded CSV. No external company information has been added.*

## Prompt:
12/30/2026, 4:20:33 PM

Now divide this whole project into smaller blocks that need to be generated by the antigravity IDE

The blocks should be logically correct and should be in an order so that they do not interfere in each other's development.

Keep the explanation short for this give me just the main points that needs to be considered

## Response:
12/30/2026, 4:20:41 PM · gpt-6

# FileSure – Project Development Breakdown

I recommend dividing the project into **8 independent development blocks**, following this order. Each block should build on the previous one to minimise code conflicts and unnecessary rework.

## Development roadmap

1. **Block 1 – Project Setup &amp; Data Integration**
   
   - Set up frontend and backend structure.
   - Import the 600-company CSV.
   - Define the company data schema.
   - Handle missing values and data validation.
   - Ensure company numbers are treated as strings.
2. **Block 2 – Data Processing &amp; Search Preparation**
   
   - Normalize company names and old names.
   - Prepare searchable fields.
   - Build a state and status lookup.
   - Handle special characters, spaces and case differences.
   - Preserve original company data for display.
3. **Block 3 – Search Engine Development**
   
   - Exact company-name matching.
   - Previous-name matching.
   - Company-number matching.
   - Fuzzy search for spelling mistakes.
   - Ranking and prioritization of search results.
4. **Block 4 – Filtering &amp; Search Logic Integration**
   
   - State filtering.
   - Company-status filtering.
   - Combine search and filters correctly.
   - Support clearing and resetting filters.
   - Handle multiple matching companies.
5. **Block 5 – Search Results Interface**
   
   - Display company name and registration number.
   - Display state, status and incorporation date.
   - Display old-name information where available.
   - Visually distinguish similar company records.
   - Highlight matching search terms where practical.
6. **Block 6 – User Experience &amp; Edge Cases**
   
   - No-results messages.
   - Spelling correction suggestions.
   - Empty search state.
   - Long search queries.
   - Loading and error states.
   - Clear search and filter controls.
7. **Block 7 – UI Polish &amp; Responsiveness**
   
   - Professional, modern interface.
   - Responsive desktop, tablet and mobile layouts.
   - Consistent typography, spacing and colours.
   - Accessible controls and readable results.
   - Smooth but restrained interactions.
8. **Block 8 – Testing, Deployment &amp; GitHub**
   
   - Test exact, fuzzy and old-name searches.
   - Test similar company names.
   - Test combined filters.
   - Test edge cases and performance.
   - Deploy publicly using a free hosting platform.
   - Publish complete source code on public GitHub.

## Important development rules

1. **Don't let Antigravity redesign the entire project in every block.** Ask it to modify only the relevant files.
2. Establish the data schema and search logic before developing the UI.
3. Keep search logic separate from UI components.
4. Don't use AI/LLM-based search unnecessarily. A deterministic fuzzy-search implementation is more appropriate for 600 records.
5. Test each block before proceeding to the next.
6. Keep a working version of the application throughout development.

**My recommendation\:** Complete Blocks 1–4 first. These form the actual technical foundation of the assignment. A beautiful interface cannot compensate for incorrect company matching.

## Prompt:
12/30/2026, 4:28:11 PM

Now give me various suitable tech stacks that can be used for this project.

Give at least 2 and compare them in terms of advantages and disadvantages with the task requirements.
Keep the points short and crisp for them
As the data is small, there is no need for a proper backend the frontend can directly load the data 
So take this into consideration while suggesting

## Response:
12/30/2026, 4:28:13 PM · gpt-6-mini

Since the dataset contains only **600 records**, I agree that a dedicated backend, database server or API is unnecessary. You can build this as a client-side application that loads the CSV/JSON data and performs searching and filtering directly in the browser.

Here are four suitable tech stacks.

## 1\. Tech stack comparison

**Option 1 - React + Vite** (My recommendation)

[![The Complete React JSX + Vite + Tailwind CSS 4.0 Setup: From Installation Chaos to Netlify Deployment Success](https://images.openai.com/static-rsc-4/Fv14xP5b7ORflHWh_zBJtlNqo-5yaANYEXNFcnPxIrbwNgppLJnDPVzDob950mUHQ4Dv5224dc5uaLuHMUMuaAZC0Se9al3Y5VLRA2OmFYhFhLSnX-EpWrXI6l4v13GuRrvfaSWsQAyrnFwkLVBEjeAQcdXcJkJtXOCCZzmnIrz769mUL44a6CZ3oIwRHZx_?purpose=fullsize)](https://www.linkedin.com/pulse/complete-react-jsx-vite-tailwind-css-40-setup-from-chaos-mukonkole-pizrf)

**Frontend\:** React + Vite

**Language\:** JavaScript

**Styling\:** Tailwind CSS

**Search\:** Fuse.js

**Data\:** CSV converted to JSON

**Advantages**

- Fast development and excellent performance.
- Fuse.js supports typo-tolerant fuzzy searching.
- Component-based architecture.
- Easy filtering and search-result management.
- Free deployment through Vercel or Netlify.

**Disadvantages**

- Requires some React knowledge.
- Additional dependencies compared with plain JavaScript.

**Option 2 - Vanilla JavaScript**

[![The Basics of Front-End Web Development](https://images.openai.com/static-rsc-4/QUxJOQMBWFODNAVg21oSNI_EuGUMNmaleF5Tm-H14ExHwEKaQhYD9cZJhkd0--ZCS6eCRIJzHmXocKBCV60GCnQwozNFUJlZV4HG6xrVPCWl8LtbcGhEa-TQYLHKDffz8mUZowIoOBBsmQ3IBkTeRCGX7drnjRaWmun1lrwWqXsMMxLKWnjbhKYJIYBDiFzf?purpose=fullsize)](https://www.linkedin.com/pulse/basics-front-end-web-development-tony-ekpo-nskzf)

**Frontend\:** HTML + CSS + JavaScript

**Styling\:** CSS / Tailwind CSS

**Search\:** Fuse.js

**Data\:** CSV / JSON

**Advantages**

- Very lightweight.
- No framework overhead.
- Simple deployment.
- Full control over search logic.

**Disadvantages**

- More manual DOM manipulation.
- Harder to maintain as features grow.
- Component reuse requires additional structuring.

**Option 3 - Next.js**

[![Next.js + Typescript + tailwindcss Boilerplate - DEV Community](https://images.openai.com/static-rsc-4/zT4a8GgDCiPhg6_J6v7OnWUQ-f6D6VLPKfKFdGU7mK0o5xiXuD5a1MBOXmWe0yjkzRDvNQgKdbhmYMjiOFiwiXFJlHTMUigDsM_WGGqoe5t98z9qTvSrHLwzUhhz3BZoqZFbdTfw0GYsH7fcJovAnruZAY45tDlcs9KfTWsoyCPJ9ZqkCSUAevTvuCkYaygf?purpose=fullsize)](https://dev.to/rakumairu/next-js-typescript-tailwindcss-boilerplate-leo)

**Frontend\:** Next.js + React

**Language\:** TypeScript

**Styling\:** Tailwind CSS

**Search\:** Fuse.js

**Data\:** JSON

**Advantages**

- Strong project structure.
- TypeScript improves reliability.
- Good routing and scalability.
- Can be deployed statically.

**Disadvantages**

- More complex than necessary.
- Server-side features provide little benefit here.
- More configuration and learning overhead.

**Option 4 - Vue.js + Vite**

[![Blog](https://images.openai.com/static-rsc-4/HmlpZMnMv2nNp6orRl-Dso_vHPGM01e09rY_HIsHI1OgXOxces_sD4yS2IA41XX5UFsriAWTyNx_tvuUiprrQlennTrfDFdDmZ5_bzmknZ34J0oWFaDiEnl-piyBnbqBR2HVtL83853cPQh2Agk4YZTyLheRgGj8Tx3JoDfgIoIhaixJN5jHOnR0LWPKL1D3?purpose=fullsize)](https://acadeller.com/blog)

**Frontend\:** Vue 3 + Vite

**Language\:** JavaScript

**Styling\:** Tailwind CSS

**Search\:** Fuse.js

**Data\:** JSON

**Advantages**

- Lightweight and reactive.
- Clean component structure.
- Relatively easy to learn.
- Good for interactive filtering.

**Disadvantages**

- Smaller ecosystem compared with React.
- Less suitable if you are already more comfortable with React.

## 2\. Comparison against assignment requirements

| Requirement | React + Vite | Vanilla JS | Next.js | Vue + Vite |
|--------|--------|--------|--------|--------|
| Fuzzy search | Excellent | Excellent | Excellent | Excellent |
| Old-name search | Excellent | Excellent | Excellent | Excellent |
| Company-number search | Excellent | Excellent | Excellent | Excellent |
| State/status filters | Excellent | Good | Excellent | Excellent |
| Similar-name differentiation | Excellent | Good | Excellent | Excellent |
| Responsive UI | Excellent | Good | Excellent | Excellent |
| Development complexity | Medium | Low initially | High | Medium |
| Deployment | Easy | Very easy | Easy | Easy |

*Search capabilities depend on implementation, not the frontend framework.*

## 3\. Recommended supporting libraries

| Library | Purpose |
|--------|--------|
| Fuse.js | Fuzzy search and spelling tolerance |
| PapaParse | Read and parse the original CSV |
| Tailwind CSS | Responsive styling |
| Lucide React | Consistent icons |
| React Router | Optional, if multiple pages are needed |

You can skip React Router if the application is a single search page.

## 4\. My final recommendation

(Best fit for this assignment)

# React + Vite + JavaScript + Tailwind CSS + Fuse.js

**Data handling\:** CSV → JSON → Browser memory

**Search\:** Fuse.js with custom ranking and exact-match prioritisation.

**Filtering\:** Native JavaScript filtering.

**Deployment\:** Vercel or Netlify.

**Backend\:** None required.

One important technical consideration: don't rely entirely on Fuse.js defaults. Configure separate searchable fields and weights for current name, old name and company number. Exact company-number matches should take priority over fuzzy name matches.

Also, 600 records are small enough to load entirely in browser memory, so you don't need pagination at the data-processing level. You can still paginate the displayed results if necessary.

**I'd choose React + Vite.** It provides the best balance of development speed, maintainability, search functionality and professional UI for this particular take-home assignment.

## Prompt:
12/30/2026, 4:36:19 PM

ok we will use the React + Vite tech stack 
Now give me the overall architecture and the process diagram for this project, considering the tech stack that we just selected 

It should consider all the main processes such as:  data ingestion , data preprocessing , search engine architecture , the duplicate names handling architecture and all the relevant processes

## Response:
12/30/2026, 4:36:56 PM · gpt-6-mini

# FileSure Company Search - Overall System Architecture

**Selected stack\:** React + Vite + JavaScript + Tailwind CSS + Fuse.js + PapaParse.

The application will use a **client-side architecture**\. There will be no dedicated backend, API, or database. The browser will load the 600 company records, preprocess them, and perform all search and filtering operations locally.

The architecture should separate data ingestion, preprocessing, search, filtering, duplicate handling, and UI rendering. This will make development easier and prevent different modules from interfering with each other.

## 1\. High-level architecture

**Source dataset**

companies.csv - 600 records

**1\. Data ingestion layer**

PapaParse · CSV parsing · Validation

**2\. Data preprocessing layer**

Normalization · Missing values · Search fields · Unique IDs

**3\. In-memory company data**

Normalized records + original display data

**4A. Search engine**

Fuse.js · Exact + fuzzy matching · Ranking

**4B. Filter engine**

State · Status · Combined filters

**5\. Result processing &amp; duplicate handling**

Merge · Deduplicate by company number · Preserve distinct companies · Sort

**6\. React presentation layer**

Search bar · Filters · Result cards · Suggestions · Empty states

**7\. User interaction**

View results · Refine query · Change filters · Reset search

## 2\. Detailed process architecture

### A. Data ingestion and preprocessing

**Input: companies.csv**

**PapaParse**

- Read CSV file.
- Parse 600 rows into JavaScript objects.
- Validate required fields.
  
  **Data validation**
- Check company number uniqueness.
- Check mandatory fields.
- Handle blank old names.
- Validate date and numerical fields.
  
  **Data normalization**
- Convert search text to lowercase.
- Trim leading/trailing spaces.
- Normalize punctuation and repeated spaces.
- Preserve original values for display.
  
  **Enriched company records**
- Assign company number as unique record ID.
- Generate normalized search fields.
- Prepare state and status values.
  
  (Output: Clean in-memory dataset)

**Important\:** Maintain two versions of relevant fields\:

- Original values: used for displaying company information.
- Normalized values: used for matching and searching.

Do not overwrite the original company names during preprocessing.

### B. Search engine architecture

Use Fuse.js with a custom search configuration.

The search engine should support three primary search categories\:

| Search field | Matching method | Priority |
|--------|--------|--------|
| Company number | Exact / partial | Highest |
| Current company name | Exact / fuzzy | High |
| Old company name | Exact / fuzzy | High |

**Search processing\:**

1. Receive user query.
2. Normalize the query.
3. Check exact company-number matches.
4. Check exact current-name matches.
5. Check exact old-name matches.
6. Run Fuse.js fuzzy matching.
7. Combine matching records.
8. Remove duplicate records by company number.
9. Rank results by match quality.
10. Send results to the filter stage.

Recommended Fuse.js configuration\:

- Weighted search keys.
- Lower threshold for stricter fuzzy matching, tuned using test cases.
- Ignore case.
- Support partial matching.
- Use a custom ranking strategy for exact matches.

**Important\:** Fuse.js should not be the only matching mechanism. Exact matching should be handled separately so that a strong exact match is not buried under fuzzy results.

### C. Duplicate company-name handling architecture

This is one of the most important parts of the assignment.

The dataset contains repeated company names, so the application must distinguish between\:

- Duplicate names belonging to different companies.
- Duplicate records belonging to the same company.
- Previous names that match another company's current name.

**Search query: Aarohan Agro**

**Matching company records**

**Company A**

Aarohan Agro Private Limited

Maharashtra · Active · 2007

Company No: Unique identifier A

**Company B**

Aarohan Agro Private Limited

Telangana · Amalgamated · 1996

Company No: Unique identifier B

(Two separate results retained)

**Rules to implement\:**

1. Never use company name as the unique identifier.
2. Use `company_number` as the unique key.
3. Never remove different companies just because their names are identical.
4. Merge duplicate search hits for the same company number.
5. Show state, status, incorporation date and paid-up capital to distinguish similar companies.
6. Label whether a result matched through its current name or previous name.

### D. Filtering architecture

Filters should operate on the search results, not independently on the original dataset.

Recommended sequence\:

`Search results → State filter → Status filter → Final results`

Logic\:

- State filter: Match selected state.
- Status filter: Match selected status.
- Both filters: Apply AND logic.
- Multiple selected states or statuses, if supported: Apply OR within each filter category.
- Reset: Restore all matching search results.

Example\:

User searches `Aarohan` and selects\:

- State: Maharashtra
- Status: Active

Only companies satisfying all three conditions should appear.

### E. Result processing and ranking

Before displaying results\:

- Combine exact and fuzzy matches.
- Remove repeated hits for the same company number.
- Retain companies with identical names.
- Prioritize exact company-number matches.
- Prioritize exact current-name matches over weaker fuzzy matches.
- Keep old-name matches identifiable.
- Sort remaining fuzzy results by relevance.

Avoid arbitrary alphabetical sorting that can push the strongest match down the list.

---

## 3\. Complete user search process diagram

This represents the actual runtime process after the dataset has been loaded.

```mermaid

flowchart TD
    A([User opens application]) --> B[Load CSV dataset]
    B --> C[PapaParse]
    C --> D[Validate and normalize records]
    D --> E[Build Fuse.js search index]
    E --> F[Display search interface]

    F --> G[User enters search query]
    G --> H{Query empty?}

    H -->|Yes| I[Show default state or filtered companies]
    H -->|No| J[Normalize query]

    J --> K[Exact company number matching]
    K --> L[Exact current and old name matching]
    L --> M[Fuzzy search using Fuse.js]
    M --> N[Combine matching records]
    N --> O[Deduplicate by company number]
    O --> P[Rank results]

    I --> Q[Apply selected filters]
    P --> Q

    Q --> R[Apply state filter]
    R --> S[Apply status filter]
    S --> T{Any results?}

    T -->|Yes| U[Display company result cards]
    T -->|No| V[Display helpful no-results message]

    U --> W[User refines query or filters]
    V --> W
    W --> G
```

## 4\. React component and state architecture

Keep the UI components separate from the search logic.

**App.jsx - Main application**

**SearchPage**

**SearchBar**

User query input

**FilterPanel**

State and status

**ResultsList**

Matching companies

**CompanyCard**

Individual company details

**EmptyState**

No-results guidance

**ResultSummary**

Result count and match type

---

**Separate logic modules**

- `dataLoader.js` - CSV loading and validation.
- `preprocessor.js` - Data normalization.
- `searchEngine.js` - Exact and fuzzy matching.
- `filterEngine.js` - State and status filters.
- `resultProcessor.js` - Deduplication and ranking.

### Recommended React state

| State variable | Purpose |
|--------|--------|
| `companies` | Loaded company records |
| `query` | Search input |
| `selectedState` | State filter |
| `selectedStatus` | Status filter |
| `results` | Final matching records |
| `loading` | Loading indicator |
| `error` | Data-loading errors |

Build the Fuse.js index once after data preprocessing. Don't rebuild it every time the user types.

## 5\. Suggested project folder structure

```text
filesure-search/
│
├── public/
│   └── data/
│       └── companies.csv
│
├── src/
│   ├── components/
│   │   ├── SearchBar.jsx
│   │   ├── FilterPanel.jsx
│   │   ├── ResultsList.jsx
│   │   ├── CompanyCard.jsx
│   │   ├── EmptyState.jsx
│   │   └── ResultSummary.jsx
│   │
│   ├── services/
│   │   ├── dataLoader.js
│   │   ├── preprocessor.js
│   │   ├── searchEngine.js
│   │   ├── filterEngine.js
│   │   └── resultProcessor.js
│   │
│   ├── hooks/
│   │   └── useCompanySearch.js
│   │
│   ├── utils/
│   │   └── normalizeText.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── package.json
└── vite.config.js
```

## 6\. Important technical decisions

These are the decisions I recommend locking before asking Antigravity to generate the application.

| Area | Recommended approach |
|--------|--------|
| Data storage | Static CSV file |
| CSV parsing | PapaParse |
| Data processing | JavaScript |
| Search | Fuse.js + exact matching |
| Unique identification | Company number |
| Duplicate handling | Deduplicate by company number, never name |
| Filtering | Native JavaScript |
| State management | React useState / custom hook |
| Search performance | Build index once, debounce input |
| Deployment | Vercel / Netlify |
| Backend | Not required |

## 7\. Development sequence

Follow this implementation order\:

1. **Foundation\:** Project setup, CSV ingestion and validation.
2. **Data layer\:** Normalization and enriched company records.
3. **Search engine\:** Exact matching, fuzzy matching and ranking.
4. **Duplicate handling\:** Same-name and old-name collision handling.
5. **Filtering\:** State and status filters.
6. **Integration\:** Connect search, filters and result processing.
7. **Frontend\:** Build search interface and company result cards.
8. **Finalization\:** Edge cases, testing, responsive design and deployment.

**One final architectural recommendation\:** Keep the search engine independent of React. It should accept a query and company dataset and return matching company records. This makes it easier to test search accuracy separately from the UI.

That separation is important because the core evaluation challenge is finding the correct company, not simply building a good-looking search page.

## Prompt:
12/31/2026, 12:28:12 PM

Is it really necessary to use Papaparse for parsing on runtime if we directly use a preprocessed JSON dataset after the proper conversion

answer in short and crisp

## Response:
12/31/2026, 12:28:13 PM · gpt-6

No. **PapaParse is unnecessary if you convert the CSV into JSON beforehand.**

### Recommended approach

1. Convert `companies.csv` into `companies.json` during development.
2. Perform validation, normalization and preprocessing beforehand.
3. Store the resulting JSON in `public/data/`\.
4. Load JSON using JavaScript's native `fetch()`\.
5. Build the Fuse.js search index once after loading.

**Benefits\:**

- Fewer runtime dependencies.
- Faster and simpler data loading.
- Less browser-side processing.
- Cleaner architecture.

**My recommendation\:** Use a preprocessed JSON dataset and remove PapaParse entirely. For just 600 records, this is the simpler approach.

## Prompt:
12/31/2026, 12:30:33 PM

ok then we will go with the JSON approach. Also, tell me what happens when one company's previous name matches another company's current name?

## Response:
12/31/2026, 12:30:34 PM · gpt-6-mini

This is an important edge case, and we should handle it without merging the two companies.

**Example\:**

Suppose the dataset contains\:

| Attribute | Company A | Company B |
|--------|--------|--------|
| Current name | Sunrise Technologies Ltd | Sunrise Industries Ltd |
| Previous name | Sunrise Industries Ltd | — |
| Company number | CIN-A | CIN-B |

Now, a user searches for `Sunrise Industries Ltd`\.

The search engine should return **both companies**\:

**Sunrise Industries Ltd** (Current name match)

Company B · CIN-B

Current registered name: Sunrise Industries Ltd

---

**Sunrise Technologies Ltd** (Previous name match)

Company A · CIN-A

Previous name: Sunrise Industries Ltd

### Rules we should implement

1. Search both `name` and `old_name`\.
2. Prioritize current-name exact matches over previous-name exact matches.
3. Never merge companies based on matching names.
4. Identify each company using its unique `company_number`\.
5. Clearly label whether the match came from the current or previous name.

**My recommendation\:** Implement a `matchedField` property in search results with values such as `current_name`, `old_name`, or `company_number`\.

This will make match identification transparent and prevent confusion when company names overlap.

## Prompt:
12/31/2026, 12:36:02 PM

Now let's go deeper into the Search algorithm 
How should we design the search algorithm to handle exact matches, partial matches and spelling mistakes , also explain me the matching process as we are using Fuse.js 

also can we add rule based system appraoch for it

## Response:
12/31/2026, 12:36:10 PM · gpt-6-mini

> **Ranking search results**
>
> I’m designing a staged search: normalize input, check exact company-number matches first, then current names, former names, partial matches, and finally fuzzy matching.
> 
> I’ll combine Fuse scores with explicit boosts, prioritize current names over former ones, deduplicate by company number, apply filters, and return confidence tiers.
>
> **Ranked search results**
>
> 
>
> ****
>
> 
>
> Worked for 10s

Yes. In fact, I strongly recommend combining **Fuse.js + a Rule-Based Matching System** rather than relying on Fuse.js alone.

Fuse.js is good at finding approximate matches, but it should not independently decide which company is the most relevant result.

For FileSure, we should build a **Hybrid Search Algorithm** consisting of deterministic matching rules, fuzzy matching and custom ranking.

# 1\. Proposed search algorithm architecture

I recommend dividing the search engine into five stages\:

**User Search Query**

Example: Aarohan Agroo

**Stage 1 - Query Preprocessing**

Lowercase · Trim · Normalize spaces · Remove unnecessary punctuation

**Stage 2 - Rule-Based Exact &amp; Partial Matching**

Company number · Exact name · Prefix · Substring · Old name

**Stage 3 - Fuse.js Fuzzy Matching**

Typo tolerance · Approximate matching · Similarity scoring

**Stage 4 - Rule-Based Ranking &amp; Deduplication**

Match priority · Relevance · Company number deduplication

**Stage 5 - Final Search Results**

Ranked companies + match type + highlighted text

# 2\. Stage 1 - Query preprocessing

Before searching, normalize the user's input.

For example\:

| Original query | Normalized query |
|--------|--------|
| `AAROHAN AGRO` | `aarohan agro` |
| `Aarohan Agro` | `aarohan agro` |
| `Aarohan   Agro` | `aarohan agro` |
| `Aarohan-Agro` | `aarohan agro` |

Recommended operations\:

- Convert to lowercase.
- Trim whitespace.
- Remove unnecessary punctuation.
- Normalize multiple spaces.
- Preserve meaningful alphanumeric characters.

Apply compatible normalization to current and previous company names.

**Important\:** Never modify the original company names. Maintain separate normalized fields.

# 3\. Stage 2 - Rule-based exact and partial matching

Before invoking Fuse.js, perform deterministic matching.

I recommend these matching categories\:

### A. Exact matching

The normalized query exactly matches\:

- Current company name.
- Previous company name.
- Company registration number.

Example\:

(Exact match)

Query: `Aarohan Agro Private Limited`

Result: `Aarohan Agro Private Limited`

Highest name-match priority

### B. Prefix matching

The query matches the beginning of a company name.

Example\:

- Query: `Aarohan`
- Result: `Aarohan Agro Private Limited`

This is useful when users don't remember the complete company name.

### C. Substring matching

The query appears anywhere within the company name.

Example\:

- Query: `Agro Private`
- Result: `Aarohan Agro Private Limited`

### D. Previous-name matching

Apply the same exact, prefix and substring matching rules to `old_name`\.

Always identify these as previous-name matches.

### E. Company number matching

Company numbers should have their own matching rules\:

- Exact registration number.
- Partial registration number.
- Case-insensitive matching.

Do not use ordinary fuzzy company-name matching as the primary mechanism for registration numbers. A wrong registration number can identify an entirely different company.

# 4\. Stage 3 - Fuse.js fuzzy matching

This is where Fuse.js becomes important.

## How Fuse.js works

Fuse.js uses an approximate string-searching algorithm based on the Bitap algorithm.

In simple terms, it compares the search query with available text and identifies approximate matches, even when characters are missing, inserted, substituted or misplaced.

For example\:

**User query**

## Aarohan Agroo

---

**Possible search results**

Aarohan Agro Private Limited (Strong match)

Aarohan Agriculture Limited (Possible match)

Aarohan Industries Limited (Weaker match)

Fuse.js evaluates matching text and generates a relevance score.

**Understanding Fuse.js scores\:**

| Score | Interpretation |
|--------|--------|
| 0 | Perfect match |
| Close to 0 | Strong match |
| Around 0.3 | Weaker match |
| Close to 1 | Poor match |

Lower scores indicate better matches.

These are illustrative interpretations, not fixed confidence percentages.

## Recommended Fuse.js configuration

For this assignment, start with\:

```javascript
const fuseOptions = {
  includeScore: true,
  includeMatches: true,
  shouldSort: false,
  ignoreLocation: true,
  threshold: 0.35,
  minMatchCharLength: 2,

  keys: [
    { name: "name", weight: 0.7 },
    { name: "old_name", weight: 0.3 }
  ]
};
```

**Why these settings?**

| Setting | Purpose |
|--------|--------|
| `includeScore` | Get relevance scores |
| `includeMatches` | Identify matched fields and highlight text |
| `shouldSort` | Disable Fuse's default sorting because we implement custom ranking |
| `ignoreLocation` | Avoid penalizing matches based on their position |
| `threshold` | Control fuzzy matching tolerance |
| `minMatchCharLength` | Avoid extremely short character matches |
| `keys` | Prioritize current names over previous names |

The threshold of 0.35 is only a starting point. We should tune it using actual test queries.

# 5\. Stage 4 - Rule-based ranking system

This is the most important improvement.

We should not simply combine every result and sort by Fuse.js score.

Instead, create a priority hierarchy.

## Recommended matching priority

| Priority | Match category |
|--------|--------|
| 1 | Exact company number |
| 2 | Exact current company name |
| 3 | Exact previous company name |
| 4 | Prefix current company name |
| 5 | Substring current company name |
| 6 | Prefix previous company name |
| 7 | Substring previous company name |
| 8 | Fuzzy current company name |
| 9 | Fuzzy previous company name |

Within each fuzzy category, sort by Fuse.js score (lowest first).

This gives us predictable ranking.

### Example

User searches\:

`Aarohan Agro`

Suppose we have\:

| Company | Match type |
|--------|--------|
| Aarohan Agro Pvt Ltd | Exact/strong current-name match |
| Aarohan Agro Industries | Prefix match |
| Aarohan Agriculture Ltd | Fuzzy match |
| Sunrise Technologies Ltd | Previous-name match |

The ranking system places stronger matches ahead of weaker matches, while keeping previous-name matches identifiable.

One refinement: a query that matches both a company's current and previous name should produce only one result for that company, with the strongest applicable match label.

# 6\. Can we build a proper rule-based scoring system?

Yes. We can go one step further and assign points to matching categories.

For example\:

| Matching condition | Illustrative points |
|--------|--------|
| Exact company number | 100 |
| Exact current name | 95 |
| Exact previous name | 90 |
| Current name prefix | 85 |
| Current name substring | 75 |
| Previous name prefix | 70 |
| Previous name substring | 60 |
| Fuzzy current name | 40-59 |
| Fuzzy previous name | 25-39 |

For fuzzy results, we can convert the Fuse.js score into a ranking score within its category.

For example\:

$$
Score = 40 + (1-FuseScore)\times 19
$$

This gives fuzzy current-name matches a score between approximately 40 and 59.

**Important\:** These points are ranking weights, not actual probabilities that a company is correct.

I would use priority tiers first and scoring within tiers second. That prevents a fuzzy result from accidentally outranking an exact match.

# 7\. Stage 5 - Duplicate handling

After collecting all matching results\:

1. Combine results from all matching stages.
2. Group records using `company_number`\.
3. Keep one result per company number.
4. Retain the highest-priority match type.
5. Preserve companies with identical names but different company numbers.
6. Display the match reason.

For example, if one company matches through both its current and previous names, show it only once.

But if two different companies share the same name, show both.

# 8\. Additional rules worth implementing

These will improve search quality\:

| Rule | Expected behaviour |
|--------|--------|
| Short query protection | Avoid aggressive fuzzy matching for 1-2 character queries |
| Common suffix handling | Handle Pvt Ltd, Private Limited, Ltd, etc. carefully |
| Word-order variation | Support searches where words are entered in a different order |
| Old-name collision | Return both companies with different match labels |
| Company number priority | Exact CIN should always rank first |
| Empty query | Show the default state rather than running fuzzy search |
| No results | Suggest checking spelling or trying an old company name |
| Multiple matches | Never arbitrarily discard companies with identical names |

One caution: don't blindly remove company suffixes such as `Private Limited` from all names. Maintain a normalized search representation for suffix-insensitive matching while preserving the original name and exact-name matching.

---

# 9\. Final recommended algorithm

Here is the implementation flow I would lock for FileSure\:

```mermaid

flowchart TD
    A([User enters query]) --> B[Normalize query]
    B --> C{Query empty?}
    C -->|Yes| D[Show default state]
    C -->|No| E[Exact company number search]
    E --> F[Exact current and old name search]
    F --> G[Prefix and substring matching]
    G --> H[Fuse.js fuzzy search]
    H --> I[Collect all candidates]
    I --> J[Assign match priority and scores]
    J --> K[Deduplicate by company number]
    K --> L[Sort by priority and relevance]
    L --> M[Apply state and status filters]
    M --> N{Results found?}
    N -->|Yes| O[Display ranked company cards]
    N -->|No| P[Display suggestions and no-results state]
```

## 10\. My final recommendation

(Recommended architecture)

**Hybrid Rule-Based + Fuse.js Search**

- Rule-based system: Exact, prefix, substring and company-number matching.
- Fuse.js: Typo tolerance and approximate name matching.
- Custom ranking: Prioritize reliable matches.
- Deduplication: Use company number.
- Match identification: Current name, previous name or registration number.
- Filtering: State and status after candidate generation.

**One thing I would strongly recommend\:** Before finalizing the algorithm, create a test dataset of at least 30-40 search queries covering exact matches, typos, partial names, old names, duplicate names and company numbers. Measure whether the correct company appears and whether it is ranked appropriately.

For this assignment, search accuracy and predictable results matter much more than making the algorithm unnecessarily sophisticated.

## Prompt:
12/31/2026, 12:43:23 PM

As simply removing the duplicate data is not an option in this project as several companies have similar names , so how should we approach this in order for us to be able to handle the dupicate names and properly distinguish them accordingly

## Response:
12/31/2026, 12:43:24 PM · gpt-6-mini

The correct approach is to **deduplicate search results, not company records or company names.**

These are two completely different things.

If two companies have identical names but different registration numbers, both must remain in the results.

## 1\. Use Company Number as the unique identifier

Every company should be identified using its `company_number`, never its name.

Example\:

| Attribute | Company A | Company B |
|--------|--------|--------|
| Name | Aarohan Agro Pvt Ltd | Aarohan Agro Pvt Ltd |
| Company number | CIN001 | CIN002 |
| State | Maharashtra | Telangana |
| Status | Active | Amalgamated |
| Incorporated | 2007 | 1996 |
| Paid-up capital | ₹20 lakh | ₹50 lakh |

These are two separate companies despite having identical names.

## 2\. Implement a duplicate-name handling system

I recommend this architecture\:

**Search query: Aarohan Agro**

**Search engine finds matching records**

**Group by company number**

Remove repeated hits for the same company, not different companies.

**Check name similarity**

Identify exact, partial and fuzzy matches.

**Generate separate company results**

**Company A**

Maharashtra

Active · 2007

CIN001

**Company B**

Telangana

Amalgamated · 1996

CIN002

## 3\. Display enough information to distinguish companies

I recommend displaying the following information on every result card\:

| Field | Purpose |
|--------|--------|
| Company name | Primary identification |
| Company number | Unique identification |
| State | Geographic distinction |
| Status | Current registration status |
| Incorporation date | Historical distinction |
| Previous name | Historical name matching |
| Paid-up capital | Additional differentiation |

Don't overcrowd the result cards. Company name, company number, state and status should be immediately visible. Other details can be displayed below.

## 4\. Handle three different duplicate scenarios

| Scenario | Expected behaviour |
|--------|--------|
| Same name, different company numbers | Display both companies |
| Different names, same old name | Display both companies and label match type |
| Same company matched through current and old name | Display only once |

## 5\. Additional improvement: Similarity grouping

You can optionally group highly similar company names visually.

For example\:

**Companies matching Aarohan Agro**

- Aarohan Agro Private Limited
- Aarohan Agro Industries Limited
- Aarohan Agro Trading Limited

This is a presentation feature, not a data-merging operation.

I would make this optional rather than introducing complicated grouping into the initial search implementation.

---

## 6\. Final implementation rules

These are the rules I would establish before development\:

1. Never delete records based on company-name similarity.
2. Use `company_number` as the unique identifier.
3. Deduplicate only repeated search hits for the same company number.
4. Preserve all companies with identical or similar names.
5. Display distinguishing company attributes.
6. Show whether a result matched through its current name or previous name.
7. Rank results by relevance without hiding lower-ranked valid matches.

**My recommendation\:** Don't build a separate duplicate-removal algorithm. Build a *company identity and result-resolution system* around unique company numbers.

That is more accurate, simpler to maintain and directly addresses the actual problem FileSure wants you to solve.

## Prompt:
12/31/2026, 12:45:43 PM

Can we use fuzzy logic for CIN number as if we use it for CIN number then it would take is a whole different entity

## Response:
12/31/2026, 12:45:45 PM · gpt-6-mini

Yes, but **I would strongly advise against using fuzzy matching for CIN numbers in the same way we use it for company names.**

Your concern is correct: a small typo in a CIN can accidentally return an entirely different company.

### Why fuzzy CIN matching is risky

Suppose the actual CIN is\:

`U63241MH2023PTC100001`

The user enters\:

`U63241MH2023PTC100007`

A fuzzy search might consider these similar and return the wrong company.

Unlike company names, CIN numbers are unique identifiers. Similarity does not imply identity.

### My recommended CIN search strategy

| Matching type | Approach | Behaviour |
|--------|--------|--------|
| Exact match | Strict equality | Highest priority |
| Partial match | Substring matching | Return matching CINs |
| Typo detection | Rule-based validation | Identify potentially incorrect characters |
| Fuzzy match | Avoid automatic acceptance | Never treat as confirmed identity |

### Better approach: CIN-aware typo detection

We can introduce a separate CIN validation mechanism\:

1. Detect whether the query resembles a CIN.
2. Normalize its case and remove permitted formatting characters.
3. Check its length and structural format.
4. Search for exact matches.
5. If no exact match exists, optionally identify near matches.
6. Display them under **Possible CIN matches – Verify before selecting**\.

For example\:

(No exact CIN match)

**Search\:** `U63241MH2023PTC100007`

**Possible match\:**

`U63241MH2023PTC100001`

This is a possible typo correction, not a confirmed company identity.

### Final recommendation for FileSure

Use two independent matching strategies\:

- **Company names\:** Exact + partial + fuzzy matching using Fuse.js.
- **CIN numbers\:** Exact + partial matching, with separate typo detection and optional suggestions.

**The golden rule: A fuzzy CIN match must never be presented as an exact company identification.**

This separation will make your search engine considerably more reliable.

## Prompt:
12/31/2026, 12:47:32 PM

But in this case what if a user types only the key words like PTC of the CIN number wuldnt this case return no search result as the search would confus it for Name rather searching it for CIN 

how to rectify this

## Response:
12/31/2026, 12:47:33 PM · gpt-6-mini

You're correct. With the current approach, if the user types only `PTC`, the search might treat it as a company-name query and fail to find the companies whose CIN contains `PTC`\.

**The solution is to make the search field-aware rather than relying on the query to belong to only one category.**

### 1\. Search across all relevant fields

Every query should be checked against\:

- Current company name
- Previous company name
- Full CIN
- Partial CIN components (such as `PTC`, `UP2023`, `2023PTC`, `PTC100`\)

Do not force the user to specify whether they're searching by name or CIN.

### 2\. Detect the query type, but don't depend on detection alone

You can classify the query to improve ranking\:

| User input | Likely search intent |
|--------|--------|
| `Tata` | Company name |
| `PTC` | CIN component or company name |
| `UP2023` | Partial CIN |
| `U12345UP2023PTC100000` | Full CIN |
| `Tata PTC` | Could be either |

But classification should influence ranking, not decide which fields are searched.

### 3\. Implement multi-field matching

I recommend this approach\:

```javascript
function searchCompanies(query, companies) {
  const q = normalizeText(query);

  if (!q) return [];

  const results = companies.map(company => {
    let score = 0;
    let matchType = [];

    const name = normalizeText(company.name);
    const oldName = normalizeText(company.old_name);
    const cin = normalizeText(company.company_number);

    // Current company name
    if (name === q) {
      score = Math.max(score, 100);
      matchType.push("Exact company name");
    } else if (name.includes(q)) {
      score = Math.max(score, 75);
      matchType.push("Company name");
    }

    // Previous company name
    if (oldName && oldName.includes(q)) {
      score = Math.max(score, 65);
      matchType.push("Previous name");
    }

    // CIN matching
    if (cin === q) {
      score = Math.max(score, 120);
      matchType.push("Exact CIN");
    } else if (cin.includes(q)) {
      score = Math.max(score, 90);
      matchType.push("CIN component");
    }

    return { ...company, score, matchType };
  });

  return results
    .filter(company => company.score > 0)
    .sort((a, b) => b.score - a.score);
}
```

This is illustrative logic; retain your Fuse.js fuzzy search as an additional matching layer for company names.

### 4\. What should happen for `PTC`?

**Search input** (Example)

**PTC**

**Search results**

---

**ABC Technologies Pvt Ltd** (CIN match)

U72900MH2022PTC123456

---

**PTC Industries Limited** (Name match)

L12345UP2018PLC123456

Illustrative results, not actual dataset records.

Both types of results should appear, with the strongest and most relevant matches first.

### 5\. One important improvement

For CIN searches, use substring matching rather than fuzzy matching.

- `PTC` → find every CIN containing `PTC`\.
- `2023PTC` → find every CIN containing `2023PTC`\.
- Full CIN → exact match first.
- One-character typo in CIN → show possible suggestions separately, never treat them as confirmed matches.

**My recommendation\:** Use a hybrid search system\:

1. Exact CIN matching.
2. Partial CIN matching.
3. Exact current/previous name matching.
4. Prefix and substring name matching.
5. Fuse.js fuzzy name matching.
6. Merge results using `company_number` as the unique identifier.
7. Rank by match quality.

The key principle is: **search every relevant field, then rank the results. Don't classify the query and restrict the search to one field.** This handles ambiguous inputs like `PTC` without sacrificing name-search functionality.



---
Powered by [ChatGPT Exporter](https://www.chatgptexporter.com)