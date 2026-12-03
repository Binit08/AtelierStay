# Hotel Rate Comparator (Temporal + Next.js)

A modular full-stack application built with Next.js (App Router), TypeScript, Tailwind CSS, and the Temporal TypeScript SDK. It queries two simulated hotel suppliers (`Supplier A` and `Supplier B`) concurrently via durable Temporal workflows, handles retries, timeouts, and cancellation, and displays the best INR (`₹`) rate.

## Prerequisites

- **Node.js** v20+ (tested on Node v25)
- **Temporal CLI** (`brew install temporal` on macOS) for running the local Temporal dev server

## Setup & Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the local Temporal dev server (Terminal 1):
   ```bash
   npm run temporal
   ```

3. Start the Temporal Worker (Terminal 2):
   ```bash
   npm run worker
   ```

4. Start the Next.js development server (Terminal 3):
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser (Temporal Web UI is at [http://localhost:8233](http://localhost:8233)).

## Available Scripts

- `npm run temporal` — Starts `temporal server start-dev` (zero external DB or Redis required).
- `npm run worker` — Runs the Temporal worker on task queue `hotel-rate-comparator`.
- `npm run dev` — Starts the Next.js App Router dev server.
- `npm run build` — Builds the production Next.js bundle.
- `npm run start` — Starts the production Next.js server.
- `npm run test` — Runs all unit and Temporal `TestWorkflowEnvironment` integration tests (`vitest run`).
- `npm run typecheck` — Runs `tsc --noEmit`.

## Architecture & Routes

- **Frontend Pages (`src/app/`)**:
  - `/` — Hotel search comparator (`City`, `Check-in`, `Check-out`, `Simulation` scenario, loading progress, `Cancel Search` abort button, winning INR offer card, and error alerts).
  - `/suppliers` — Live Supplier A & B specifications and interactive JSON probe.
  - `/workflows` — Live Temporal execution history inspector (`/api/workflows`) with direct links to Temporal Web UI.
  - `/scenarios` — Catalog of all 10 fault & rate scenarios with one-click launch into `/`.
- **Domain Layer (`src/domain/`)**: Types (`types.ts`), Zod input validation (`validation.ts`), and pure rate comparator (`rateComparator.ts`, deterministic `Supplier A` tie-breaker).
- **Mock Suppliers (`src/mock/`, `src/app/api/supplierA|B/hotels/`)**: Supports `normal`, `a-cheaper`, `b-cheaper`, `tie`, `a-fails`, `both-fail`, `a-empty`, `both-empty`, `a-slow-timeout` (6.5s abort-aware delay), and `a-flaky-2x` (fails twice, succeeds on 3rd attempt per `attemptKey`). Mapped cleanly from `/supplierA/hotels` and `/supplierB/hotels` via `next.config.ts` rewrites.
- **Temporal Workflows & Activities (`src/temporal/`)**:
  - `workflows.ts`: Runs `fetchSupplierA` and `fetchSupplierB` in parallel via `Promise.allSettled` (`startToCloseTimeout: '5 seconds'`, `scheduleToCloseTimeout: '6 seconds'`, exponential retry `200ms`, `2x`, max 3 attempts).
  - `activities.ts`: Forwards `Context.current().cancellationSignal` to `fetch`, tags offers with `supplier`, treats 4xx as `ApplicationFailure.nonRetryable`, and allows 5xx retries.
  - `worker.ts`: Registers workflows and activities and handles `SIGINT`/`SIGTERM` shutdown.
- **Service & API Layer (`src/services/`, `src/app/api/`)**:
  - `POST /api/search-hotels`: Validates input with Zod, starts the workflow with `AbortSignal` → `handle.cancel()` propagation, and maps responses (`200`, `400`, `499` client abort, `502` both suppliers failed, `503` Temporal unavailable, `504` worker timeout).
  - `GET /api/workflows`: Lists recent `compareHotelRatesWorkflow` runs from Temporal.

## Test Coverage

Run `npm test` to execute all 5 test suites (23 tests):
- `src/tests/unit/rateComparator.test.ts` — Cheaper A/B, tie-breaking, partial/all empty, invalid dates/city.
- `src/tests/unit/supplierSimulator.test.ts` — `a-flaky-2x` per-`attemptKey` retries, `delayWithAbort`, `tie`, empty responses.
- `src/tests/unit/searchRoute.test.ts` — `POST /api/search-hotels` status mapping (`200`, `400`, `499`, `502`, `503`, `504`) and pre-aborted `AbortSignal`.
- `src/tests/unit/workflowsRoute.test.ts` — `GET /api/workflows` (`200` and `503`).
- `src/tests/workflow/workflow.test.ts` — Temporal `TestWorkflowEnvironment` tests for A fails / B succeeds, both fail, >5s timeout, 2x retry then 3rd-attempt success, and mid-way `handle.cancel()`.

## Assumptions & Limitations

- Supplier retry tracking for `a-flaky-2x` is stored in-memory in `globalThis` (capped at 1000 keys) and resets when the Next.js server restarts.
- Activities default to `http://127.0.0.1:3000` (override with `SUPPLIER_API_BASE_URL`).
- `TEMPORAL_ADDRESS` defaults to `localhost:7233`, `TEMPORAL_NAMESPACE` defaults to `default`, and `TEMPORAL_UI_URL` defaults to `http://localhost:8233`.
- In `workflow.test.ts`, the >5s timeout test runs against Temporal's `TestWorkflowEnvironment` and takes ~10s wall-clock time due to the activity timeout boundary.
