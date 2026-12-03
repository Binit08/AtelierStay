# AtelierStay® — Hotel Rate Comparator

A modular full-stack application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Zod**, and the **Temporal TypeScript SDK**. It queries two simulated hotel suppliers (`Supplier A` and `Supplier B`) concurrently via durable Temporal workflows, handles retries, timeouts, and client-initiated cancellations, and selects the best INR (`₹`) hotel rate.

---

## System Architecture

```mermaid
flowchart LR
    UI["Next.js Client UI (/, /suppliers, /workflows, /scenarios)"]
    API["POST /api/search-hotels (Zod Validation + AbortSignal)"]
    WAPI["GET /api/workflows (Temporal History API)"]
    SVC["HotelSearchService & Lazy Temporal Client"]
    TS["Temporal Server (localhost:7233 / UI :8233)"]
    WK["Temporal Worker (Queue: hotel-rate-comparator)"]
    WF["compareHotelRatesWorkflow (Promise.allSettled)"]
    ACTA["fetchSupplierA (cancellationSignal)"]
    ACTB["fetchSupplierB (cancellationSignal)"]
    SUPA["GET /supplierA/hotels -> /api/supplierA/hotels"]
    SUPB["GET /supplierB/hotels -> /api/supplierB/hotels"]
    CMP["selectBestHotelOffer (Pure Price + Tie-Break)"]

    UI -->|"POST JSON + AbortController"| API
    UI -->|"GET"| WAPI
    API --> SVC
    SVC -->|"Start & Cancel"| TS
    WAPI -->|"List Runs"| TS
    TS --> WK
    WK --> WF
    WF --> ACTA
    WF --> ACTB
    ACTA -->|"GET + attemptKey"| SUPA
    ACTB -->|"GET + attemptKey"| SUPB
    WF --> CMP
```

---

## Request, Retry, Timeout & Cancellation Flow

```mermaid
sequenceDiagram
    actor User
    participant UI as "React UI (AbortController)"
    participant API as "POST /api/search-hotels"
    participant Service as "HotelSearchService"
    participant Temporal as "Temporal Server & Worker"
    participant SupA as "Supplier A"
    participant SupB as "Supplier B"

    User->>UI: Submit search (city, checkIn, checkOut, scenario)
    UI->>API: POST /api/search-hotels
    API->>API: Validate with Zod (400 if invalid)
    API->>Service: search(params, request.signal)
    Service->>Temporal: workflow.start("compareHotelRatesWorkflow")

    par Parallel Activities (5s startToClose / 6s scheduleToClose)
        Temporal->>SupA: fetchSupplierA (up to 3 attempts, 200ms * 2^n)
        Temporal->>SupB: fetchSupplierB (up to 3 attempts, 200ms * 2^n)
    end

    alt User clicks "Cancel Search" mid-way
        User->>UI: AbortController.abort()
        UI--xAPI: Connection aborted
        API->>Service: request.signal fires abort
        Service->>Temporal: handle.cancel()
        Temporal-->>SupA: Context.cancellationSignal aborts fetch
        API-->>UI: HTTP 499 Search cancelled
    else Both suppliers fail after retries
        Temporal-->>Service: ApplicationFailure ("Both hotel suppliers failed")
        API-->>UI: HTTP 502 Both hotel suppliers failed
    else One supplier succeeds or times out (>5s)
        Temporal->>Temporal: selectBestHotelOffer(offersA, offersB)
        Temporal-->>Service: SearchResponse (SUCCESS or NO_HOTELS_FOUND)
        API-->>UI: HTTP 200 JSON result
    end
```

---

## Rate Comparison & Error Decision Flow

```mermaid
flowchart TD
    Start["Promise.allSettled(fetchSupplierA, fetchSupplierB)"] --> Cancel{"Either rejected with cancellation?"}
    Cancel -->|"Yes"| ThrowCancel["Throw CancelledFailure (HTTP 499)"]
    Cancel -->|"No"| BothFail{"Both rejected?"}
    BothFail -->|"Yes"| Throw502["Throw non-retryable ApplicationFailure (HTTP 502)"]
    BothFail -->|"No"| Merge["Combine fulfilled offer arrays"]
    Merge --> Empty{"Total offers == 0?"}
    Empty -->|"Yes"| NoHotels["Return NO_HOTELS_FOUND ('No hotels found')"]
    Empty -->|"No"| Sort["Sort by price ASC, prefer 'Supplier A' on tie"]
    Sort --> Success["Return SUCCESS with bestOffer"]
```

---

## Prerequisites

- **Node.js** v20+ (tested on Node v25)
- **Temporal CLI**: `brew install temporal` (macOS) or `winget install Temporal.TemporalCLI` (Windows)

---

## Setup & Running Locally

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Quick Start (All-in-One Single Terminal — macOS & Windows)**:
   ```bash
   npm run dev:all
   ```
   *(Starts `temporal server start-dev`, waits for `localhost:7233`, and launches both `npm run worker` and `npm run dev`.)*

   **Or run in 3 separate terminals**:
   - Terminal 1: `npm run temporal` (gRPC `:7233`, Temporal Web UI `http://localhost:8233`)
   - Terminal 2: `npm run worker`
   - Terminal 3: `npm run dev`

3. **Open the app**: [http://localhost:3000](http://localhost:3000)

---

## NPM Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run temporal` | `temporal server start-dev` | Starts local in-memory Temporal server & Web UI |
| `npm run worker` | `tsx src/temporal/worker.ts` | Registers `compareHotelRatesWorkflow` & activities on `hotel-rate-comparator` |
| `npm run dev` | `next dev` | Starts Next.js App Router development server |
| `npm run dev:all` | `node scripts/dev-all.mjs` | Runs Temporal server, worker, and Next.js together |
| `npm run build` | `next build` | Builds production bundle |
| `npm run start` | `next start` | Runs production Next.js server |
| `npm run test` | `vitest run` | Runs all 6 test suites (27 unit & Temporal integration tests) |
| `npm run typecheck` | `tsc --noEmit` | Runs strict TypeScript compiler checks |

---

## Application Routes & API Contracts

### Frontend Pages
- **`/`** — Hotel Rate Comparator with destination autocomplete, date & night-count indicator, simulation scenario selector, `"Cancel Search"` abort control, INR (`₹`) winning offer card, empty state, and error alert.
- **`/suppliers`** — Supplier A & B rewrite specs and interactive live JSON probe with latency measurement.
- **`/workflows`** — Live Temporal execution history viewer (`/api/workflows`) with status badges, durations, and Temporal Web UI deep links.
- **`/scenarios`** — Reference catalog of all 10 simulation scenarios with one-click launch into `/?scenario=<id>`.

### API Endpoints

#### `POST /api/search-hotels`
Validates body with Zod (`city` non-empty 1–100 chars, valid calendar `YYYY-MM-DD`, `checkOut > checkIn`, optional `scenario`).

- **Request**:
  ```json
  {
    "city": "Mumbai",
    "checkIn": "2026-12-10",
    "checkOut": "2026-12-13",
    "scenario": "normal"
  }
  ```
- **Responses**:
  - `200 OK` (Best offer found):
    ```json
    {
      "status": "SUCCESS",
      "bestOffer": {
        "hotelId": "b-1",
        "name": "ITC Maratha, Mumbai",
        "price": 40890,
        "supplier": "Supplier B"
      }
    }
    ```
  - `200 OK` (Both empty): `{ "status": "NO_HOTELS_FOUND", "message": "No hotels found" }`
  - `400 Bad Request`: Invalid JSON or Zod validation failure
  - `499 Client Closed Request`: Client aborted request (`AbortController` → `handle.cancel()`)
  - `502 Bad Gateway`: Both suppliers failed (`ApplicationFailure.nonRetryable`)
  - `503 Service Unavailable`: Temporal server unreachable
  - `504 Gateway Timeout`: Workflow execution timed out (e.g., Temporal worker offline)

#### `GET /api/workflows`
Returns up to 15 recent `compareHotelRatesWorkflow` runs (`200 OK`, or `503` if Temporal is offline).

#### `GET /supplierA/hotels` & `GET /supplierB/hotels`
Rewritten via `next.config.ts` to `/api/supplierA/hotels` and `/api/supplierB/hotels`. Accepts `city`, `checkIn`, `checkOut`, `scenario`, and `attemptKey` (`workflowId`).

---

## Simulation Scenarios

| Scenario | Supplier A Behavior | Supplier B Behavior | Expected Outcome |
| --- | --- | --- | --- |
| `normal` | 2 city hotels (`1.0x` base) | 2 city hotels (`0.94x` base) | HTTP `200` — Supplier B wins |
| `a-cheaper` | `0.78x` base | `1.0x` base | HTTP `200` — Supplier A wins |
| `b-cheaper` | `1.0x` base | `0.76x` base | HTTP `200` — Supplier B wins |
| `tie` | `0.90x` base | `0.90x` base (identical min) | HTTP `200` — Supplier A wins tie-breaker |
| `a-fails` | HTTP `500` on all attempts | `0.94x` base | HTTP `200` — Fallback to Supplier B |
| `both-fail` | HTTP `500` on all attempts | HTTP `500` on all attempts | HTTP `502` — `"Both hotel suppliers failed"` |
| `a-empty` | `[]` | `0.94x` base | HTTP `200` — Supplier B wins |
| `both-empty` | `[]` | `[]` | HTTP `200` — `NO_HOTELS_FOUND` |
| `a-slow-timeout` | 6500ms abort-aware delay | `0.94x` base | HTTP `200` — A times out (>5s), B wins |
| `a-flaky-2x` | HTTP `500` twice, `0.84x` on 3rd | `0.94x` base | HTTP `200` — A retries & wins |

---

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── search-hotels/route.ts      # POST workflow search endpoint
│   │   ├── workflows/route.ts          # GET recent Temporal runs
│   │   ├── supplierA/hotels/route.ts   # Supplier A mock route
│   │   └── supplierB/hotels/route.ts   # Supplier B mock route
│   ├── scenarios/page.tsx              # /scenarios catalog page
│   ├── suppliers/page.tsx              # /suppliers probe page
│   ├── workflows/page.tsx              # /workflows history page
│   ├── globals.css, layout.tsx, page.tsx
├── components/                         # Modular UI components (<120 lines each)
├── domain/                             # Pure types, Zod validation, rate comparator
├── hooks/useHotelSearch.ts             # Client AbortController search hook
├── mock/                               # City catalog & supplier simulator
├── services/                           # Lazy Temporal client & search/list services
├── temporal/                           # Deterministic workflows, activities, worker
└── tests/                              # Unit & TestWorkflowEnvironment tests
```

---

## Test Coverage

Run `npm test` to execute all **6 test files (27 tests)**:

- `src/tests/unit/rateComparator.test.ts` (8 tests) — Cheaper A/B, exact tie → A, one/both empty, invalid ISO dates, `checkOut <= checkIn`, empty city.
- `src/tests/unit/supplierSimulator.test.ts` (5 tests) — `a-flaky-2x` retries, `attemptKey` isolation, `delayWithAbort`, real city hotels, stay-night scaling, `a-empty`.
- `src/tests/unit/searchRoute.test.ts` (4 tests) — `POST /api/search-hotels` HTTP status mapping (`200`, `400`, `499`, `502`, `503`, `504`) and pre-aborted `AbortSignal`.
- `src/tests/unit/workflowsRoute.test.ts` (2 tests) — `GET /api/workflows` (`200` and `503`).
- `src/tests/unit/recommendedCities.test.ts` (3 tests) — Destination prefix/substring recommendation filtering.
- `src/tests/workflow/workflow.test.ts` (5 tests) — Temporal `TestWorkflowEnvironment`: A fails/B succeeds, both fail, >5s slow supplier timeout, 2x retry then 3rd-attempt success, and mid-way `handle.cancel()` aborting `Context.current().cancellationSignal`.

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `TEMPORAL_ADDRESS` | `localhost:7233` | Temporal gRPC server address |
| `TEMPORAL_NAMESPACE` | `default` | Temporal namespace |
| `TEMPORAL_UI_URL` | `http://localhost:8233` | Temporal Web UI base URL for deep links |
| `SUPPLIER_API_BASE_URL` | `http://127.0.0.1:3000` | Base URL called by Temporal activities |

---

## Known Limitations & Assumptions

- **Simulated supplier inventory**: `/supplierA/hotels` and `/supplierB/hotels` serve deterministic, curated INR hotel catalogs (`src/mock/hotelCatalog.ts`) rather than live third-party GDS/OTA APIs, and `a-flaky-2x` attempt counts live in an in-memory `globalThis` map (capped at 1,000 keys; resets on server restart).
- **In-memory Temporal persistence**: `temporal server start-dev` runs in-memory by default, so workflow history on `/workflows` clears when the Temporal dev server restarts.
- **No authentication or rate limiting**: API routes (`/api/search-hotels`, `/api/workflows`, `/supplierA|B/hotels`) are unauthenticated for local evaluation and would require auth, rate limiting, and security headers before public deployment.
- **Single winning offer returned**: `compareHotelRatesWorkflow` returns only the single lowest-priced `bestOffer` (or `NO_HOTELS_FOUND`), assuming stay currency is INR (`₹`) and deterministic `Supplier A` tie-breaking is desired.
- **Timeout socket completion on `a-slow-timeout`**: Temporal cancels waiting on the slow activity after `startToCloseTimeout` (`5s`) / `scheduleToCloseTimeout` (`6s`) and proceeds with Supplier B, while the underlying mock HTTP request finishes at `6.5s` (producing a benign `Activity not found on completion` worker warning).
- **Bundle isolation & test timing**: `@temporalio/*` packages are excluded from client/workflow bundles via `serverExternalPackages` in `next.config.ts`. `workflow.test.ts` exercises real Temporal timeout boundaries (~13–15s total).
