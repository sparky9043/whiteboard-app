# Progress Log

A day-by-day record of what was built, taken from the commit history on `main`.
PR links go to [sparky9043/whiteboard-app](https://github.com/sparky9043/whiteboard-app/pulls?q=is%3Apr).

| Date | Focus | Commits | PRs merged |
|---|---|---|---|
| [Nov 30, 2026](#november-30-2026) | Backend foundation: users, validation, errors, tests, login | 45 | #1 – #10 |
| [Dec 1, 2026](#december-1-2026) | Frontend setup, routing, login page; `boards` table | 47 | #11 – #13 |
| [Dec 2, 2026](#december-2-2026) | Token verification, protected boards endpoints; Dashboard board list and board page | 37 | #14 – #19 |
| [Dec 3, 2026](#december-3-2026) | Deployment to Render, CI deploy job; whiteboard on the board page; Tailwind + Stitch design (home, login); `POST /api/boards` | 25 | #20 – #22 |

The commit counts leave out merge commits.

---

## November 30, 2026

**Theme:** the Express + PostgreSQL backend, from an empty repo to working signup and login with tests and CI.

### Project setup
- Created the repo layout: `README.md`, `server/` (Node 22 running `.ts` directly), and an empty `client/` placeholder.
- Added the Express app (`server/src/app.ts`), the entry point (`server/src/index.ts`), `utils/config.ts` (dotenv) and `utils/logger.ts`.
- Set up ESLint with type-checked rules and `@stylistic/semi` (`server/eslint.config.mjs`), pinned TypeScript to 6.0.3, and configured `server/tsconfig.json`.
- First test: a health-check request to `/` returns 200.
- **CI** (`.github/workflows/pipeline.yml`): install, lint and test on every run ([#1](https://github.com/sparky9043/whiteboard-app/pull/1)).

### Database
- Installed `pg`, added the `DB_*` settings to `config.ts`, and created the shared connection pool (`db/pool.ts`).
- Added `db/schema.sql` with the `users` table (UUID ids, unique username, password hash, `created_at`).
- CI now starts a `postgres:16` service and runs `schema.sql` before the tests.

### Users API
- `GET /api/users` using the **router → service → queries** layers (`users.router.ts`, `users.service.ts`, `users.queries.ts`) ([#2](https://github.com/sparky9043/whiteboard-app/pull/2)).
- Moved the user types into `types/users.types.ts` (`PublicUser`), so password hashes never reach API responses.
- Installed `bcrypt` and `jsonwebtoken`.
- `POST /api/users`: signup that stores a bcrypt-hashed password ([#3](https://github.com/sparky9043/whiteboard-app/pull/3)).
- `GET /api/users/:id`: checks the id is a UUID (400) and answers `NotFoundError` (404) when no user matches ([#6](https://github.com/sparky9043/whiteboard-app/pull/6)).

### Validation and errors
- Installed Zod and added `schemas/users.schema.ts`.
- Added a reusable `validateBody(Schema)` middleware (`utils/middleware.ts`). Signup limits: username 3–30 characters, password 8–72 ([#4](https://github.com/sparky9043/whiteboard-app/pull/4)).
- Added a central `errorHandler` middleware that logs every error.
- Custom HTTP error classes in `errors/http.errors.ts`: `BadRequestError`, `UnauthorizedError`, `ForbiddenError`, `NotFoundError`, `ConflictError`. The handler answers with their status and message ([#5](https://github.com/sparky9043/whiteboard-app/pull/5)).
- Zod validation errors now return 400 instead of 500 ([#9](https://github.com/sparky9043/whiteboard-app/pull/9)).

### Environments
- Separate dotenv files: `.env.test` for tests, `.env.dev` for development, `.env` for production (Supabase).
- Request logging with `morgan`, only in dev mode (placed before `express.json()`).

### Passwords and login
- Moved hashing into one helper, `utils/password.ts` (`password.hash`, `password.compare`; first named `pwd.ts`).
- `POST /api/login` returns a 1-hour JWT plus `id` and `username`. Unknown users and wrong passwords get the same error ([#8](https://github.com/sparky9043/whiteboard-app/pull/8)).
- Added `JWT_SECRET` to the environment and to CI.
- Wrote the login tests (`tests/login.spec.ts`) ([#9](https://github.com/sparky9043/whiteboard-app/pull/9)).
- Added a `tokenExtractor` middleware that reads `Authorization: Bearer <token>`. It was not wired into the app yet.

### Tests
- Replaced the example test with real users API tests (`tests/users.spec.ts`) ([#7](https://github.com/sparky9043/whiteboard-app/pull/7)).
- Moved shared test setup into `tests/helper.ts` (`resetDatabase`, `seedUsers`) and gave the helpers clearer names.

### Docs
- Added `CLAUDE.md` with the project conventions and the MVP roadmap ([#10](https://github.com/sparky9043/whiteboard-app/pull/10)).

---

## December 1, 2026

**Theme:** a working React frontend with routing, a login page that talks to the API, and the first step toward boards on the server.

### Frontend setup (`client/`)
- Added the Vite + React 19 + TypeScript boilerplate.
- Test setup: Vitest with jsdom, Testing Library and jest-dom (`vitest.config.ts`, `src/tests/setup.ts`).
- ESLint config mirroring the server's: type-checked rules, `@stylistic/semi`, plus the React Hooks and React Refresh plugins.
- Turned on `"strict": true`, added `vitest.config.ts` to `tsconfig.node.json`, and made Vite forward `/api` requests to the backend on port 3000.
- `npm test` now runs Vitest once and exits (`vitest run`); added `test:watch` for watch mode.
- Removed Vite DevTools and added a small CSS reset (`index.css`).
- **CI:** added a `client` job (install, lint, test) that runs alongside the server job. Documented the client in `CLAUDE.md` ([#11](https://github.com/sparky9043/whiteboard-app/pull/11)).

### Routing
- Installed React Router v8 (Data mode).
- Split the router into `AppRouter.tsx` (`createBrowserRouter`) and `routes.tsx` (the route list). The tests use the same route list.
- Pages: `pages/Home.tsx`, `pages/Login.tsx`, `pages/Dashboard.tsx`.
- Added `components/Layout.tsx`, which shows the nav bar and the current page through `<Outlet />`, and `components/NavBar.tsx` with Home and Login links (`NavLink`).
- Routes: `/` (Home), `/login`, `/dashboard`.

### Login page
- Login form with controlled inputs (`useState`) and labels.
- On submit it posts to `/api/login` with axios.
- Errors are shown on the page in `<p role="alert">`: the server's message for a 401, or a general message when the server can't be reached.
- Moved the request into `services/auth.service.ts`, which returns typed data (`LoginResponse`), with the types in `types/users.types.ts` (`LoginCredentials`, `LoginResponse`).
- Added `utils/userStorage.ts` (`saveUser`, `loadUser`, `clearUser`). After a successful login, the user is saved to `localStorage` and sent to `/dashboard`.

### Frontend tests
- `routes.spec.tsx`: which URL shows which page, the nav links, the active-link state, and moving between pages by clicking ([#12](https://github.com/sparky9043/whiteboard-app/pull/12)).
- `login.spec.tsx`:
  - the fields, typing into them, the request sent to `/api/login`, and the error messages
  - the user saved to `localStorage`, the move to `/dashboard`, and staying on `/login` after a failed login
- Switched to `@testing-library/user-event` (`userEvent.setup()`) for typing and clicking.
- Fake requests with `vi.spyOn(axios, 'post')`, so the tests never touch the network.
- `login.spec.tsx` renders the real `routes` in a memory router, and clears `localStorage` between tests.
- Updated `CLAUDE.md` for the client: structure and testing patterns ([#13](https://github.com/sparky9043/whiteboard-app/pull/13)).

### Server: boards groundwork
- Added the `boards` table to `schema.sql`: `id`, `title`, `owner_id` (refers to `users`, set to NULL if the user is deleted), `created_at`.
- Added `schemas/boards.schema.ts` (`NewBoardSchema`: optional title, 1–100 characters) and `types/boards.types.ts` (`Board`, `NewBoard`).
- `resetDatabase` now uses `TRUNCATE TABLE users CASCADE`, which fixed "cannot truncate a table referenced in a foreign key constraint".
- Added a `seedBoards()` test helper: 2 boards for alice and 3 for bob, with the real owner ids looked up first.

---

## December 2, 2026

**Theme:** verifying login tokens on the server and the first protected endpoints. Then, on the frontend, the Dashboard's board list and single board page.

### Token verification
- Added `schemas/auth.schema.ts` (`TokenPayloadSchema`) and `types/auth.types.ts` (`TokenPayload`), which describe exactly what a token contains: `{ id, username }`.
- Added `types/express.d.ts` so TypeScript knows the types of `res.locals.token` and `res.locals.user`.
- Added `utils/token.ts`, the only file that uses `jsonwebtoken`:
  - `sign()` copies only `id` and `username` into the token.
  - `verify()` checks the signature, the expiry and the payload's shape, and turns any problem into a 401.
- `login.service.ts` now uses `token.sign` (the local variable is named `newToken` so it doesn't hide the `token` import). It no longer has its own `JWT_SECRET` check, and type-only imports were fixed.

### Boards API
- `GET /api/boards` returns the logged-in user's own boards ([#14](https://github.com/sparky9043/whiteboard-app/pull/14)).
  - `tokenExtractor` now runs on every request (`app.ts`).
  - New `requireAuth` middleware, added per route: 401 for a missing, invalid or expired token.
  - New files: `boards.router.ts`, `boards.service.ts`, `boards.queries.ts`.
  - Results are sorted with `ORDER BY created_at, id`, so boards created at the same moment always come back in the same order.
- `GET /api/boards/:id` returns one board to any logged-in user ([#15](https://github.com/sparky9043/whiteboard-app/pull/15)).
  - The id is checked with `z.uuid()` (400), and an unknown id gets `NotFoundError` (404).
- `boards.spec.ts` now has 11 tests:
  - each user sees only their own boards
  - 401 for no token, a tampered token, an expired token, or a token signed with another secret
  - a single board is returned to its owner and to another logged-in user
  - 400 for an invalid id and 404 for an unknown one
- The board-list test compares titles regardless of order, because seeded boards share the same `created_at`.

### Dashboard: board list
- Installed TanStack Query (`@tanstack/react-query`) for fetching server data.
- `main.tsx` creates one `QueryClient` and wraps the app in `QueryClientProvider`. Its retry rule retries only when the server didn't answer or returned a 5xx, so a 401 or 404 shows its error at once instead of after about 7 seconds of retries.
- Grouped the dashboard's files in a folder, `pages/Dashboard/`, starting with `Dashboard.tsx` (moved from `pages/Dashboard.tsx`).
- Dashboard gets a "View Board" link and an `<Outlet />`. A child route `/dashboard/boards` shows the list.
- `types/boards.types.ts`: the client's `Board` type, with `createdAt` as a string because JSON has no Date type.
- `services/boards.service.ts`: `getBoards()` reads the saved user and sends `Authorization: Bearer <token>` to `GET /api/boards`. With no saved user, it shows "You need to log in to see your boards." without sending a request.
- `pages/Dashboard/BoardList.tsx` (first named `Boards`):
  - fetches with `useQuery(['boards'])`
  - shows "Loading boards...", the server's error message, "You don't have any boards yet.", or a `<ul>` of boards
- `pages/Dashboard/BoardItem.tsx`: each board's `<li>` shows its title and a readable created date (for example "Dec 2, 2026, 5:18 AM") in a `<time>` element.
- Renamed the component inside `BoardList.tsx` from `Boards` to `BoardList` to match its file ([#17](https://github.com/sparky9043/whiteboard-app/pull/17)).

### Dashboard: single board page
- Clicking a board's title opens it at `/dashboard/boards/:id`, and it **replaces** the list. The dashboard heading and links stay on screen ([#18](https://github.com/sparky9043/whiteboard-app/pull/18)).
  - `routes.tsx`: `boards` became a parent route **with no element**, with two children: `index` → `BoardList` and `':id'` → `BoardPage`. A route without an element just renders an `<Outlet />`, so only one child shows at a time.
- New `pages/Dashboard/BoardPage.tsx`:
  - reads `:id` with `useParams` and fetches with `useQuery(['boards', id])`
  - shows the title, the created date and a "Back to your boards" link
  - shows the server's "Invalid board id" (400) or "Board not found" (404) message, with the back link
- `BoardItem`: the title is now a link to `/dashboard/boards/<id>`.
- `boards.service.ts`: added `getBoardById(id)`. Both requests share an `authHeader()` helper.
- Moved the date formatting into `utils/formatDate.ts`, so `BoardItem` and `BoardPage` share it.

### Frontend tests: boards
- New `client/src/tests/boards.spec.tsx` with 16 tests. The fake data uses the server's seed users and board titles ("Alice's math board", ...). Each test renders the real routes inside a new `QueryClient` with `retry: false`.
- **Board list** (8 tests, [#17](https://github.com/sparky9043/whiteboard-app/pull/17)):
  - alice logs in and sees her boards
  - the token is sent in the `Authorization` header
  - one `<li>` per board, each with a readable date
  - bob's 3 boards
  - the loading, empty, logged-out and rejected-token (401) states
- **Single board page** (8 tests, [#18](https://github.com/sparky9043/whiteboard-app/pull/18)):
  - clicking a title replaces the list
  - the dashboard stays on screen
  - the board loads from its URL alone
  - the back link returns to the list
  - the loading, 400, 404 and logged-out states
  - new helpers: `mockBoardsApi()` and `serverError()`
- The client now has 32 tests, all passing. Each new test was checked by breaking the matching code on purpose.

### Tooling
- New server scripts: `check` (lint, then test), `ship` (check, then `git push`), and `test:boards`.
- Renamed the CI workflow to "Deployment Pipeline" and the server job to `server`.
- The server's `npm start` now sets `NODE_ENV=production`.
- New client scripts: `check` (lint, then test) and `ship` (check, then `git push`).

### Decisions
- Any logged-in user can open any board by its id (a shared link). Ownership isn't checked yet.
- Logout and a nav bar that changes after login are postponed, to keep the MVP simple.
- Pinned for later: a `role` column on `users` (student / teacher / admin) and a `board_members` table for per-board permissions.
- A page made of several components gets its own folder under `pages/`, starting with `pages/Dashboard/`.
- Naming: `BoardItem` is one row of the list, and a page for one route is called `<Name>Page` (`BoardPage`).
- Server data on the frontend is fetched with TanStack Query rather than `useEffect` and `useState`.

### Docs
- Brought `CLAUDE.md` up to date and started this `PROGRESS.md` ([#16](https://github.com/sparky9043/whiteboard-app/pull/16)).
- Updated `CLAUDE.md` for the Dashboard, TanStack Query and the boards tests, and added the afternoon's work to this log ([#19](https://github.com/sparky9043/whiteboard-app/pull/19)).

---

## December 3, 2026

**Theme:** getting the app deployed (one Render service serving the API and the React app, deployed from CI), and a first drawable whiteboard on the board page. Later: pen colours, Tailwind with a Stitch design for the home and login pages, and creating boards on the server.

### Deployment
- Chose one Render web service: Express serves both `/api` and the built React app. Frontend and API share one address, so no CORS is needed, and the planned httpOnly cookies and Socket.IO will be simpler. No Vercel and no Docker for now.
- `server/build_step.sh` is Render's build command. It runs with `set -euo pipefail`, so the build stops at the first failing command:
  - installs the server
  - builds the client
  - moves `client/dist` to `server/dist`
- Added `dist/` and `build/` to `server/.gitignore`. The build output is never committed.
- `server/src/app.ts`:
  - the health check moved from `/` to `/api/health`
  - any unknown `/api` path now returns a JSON 404, "Unknown endpoint"
  - when `server/dist` exists, Express serves the built files plus a fallback that sends `index.html` for any other page URL (Express 5's `'/{*splat}'`). That fallback makes refreshing `/dashboard/boards/<id>`, or opening a shared board link, work in production.
- Render settings:
  - Root Directory `server`, Build Command `bash build_step.sh`, Start Command `npm start`
  - `NODE_ENV=production` is set only by `npm start`, not in Render's environment variables. Otherwise `npm ci` would skip the Vite and TypeScript dev dependencies and the client build would fail.

### CI deploy job
- The `client` job now also runs `npm run build`, so type errors and broken builds fail CI before reaching Render.
- New `deploy` job:
  - runs only after **both** `server` and `client` pass (`needs: [server, client]`), and only on a push to `main` (skipped on PRs)
  - calls Render's deploy hook from the `RENDER_DEPLOY_HOOK_URL` repo secret with `curl --fail`, so a bad hook URL fails the job instead of passing silently
  - `concurrency: render-deploy`, so two deploys don't overlap
- Render's own auto-deploy is turned off; deploys now come only from CI.

### Whiteboard
- Installed `konva` and `react-konva`.
- New `client/src/components/WhiteBoard.tsx`:
  - a pen and an eraser (the eraser cuts see-through holes with `destination-out`)
  - an undo button that drops the last stroke
  - strokes kept in state as `{ tool, points: [x1, y1, x2, y2, ...] }`
- Fixes:
  - drawing stops when the mouse leaves the board (`onMouseLeave`). Before, releasing the button outside the board left the line following the mouse when it came back.
  - fixed 800×500 board with a border, instead of the window size minus 100 px, which ran off the bottom of the page
  - removed a `console.log` that ran on every render
  - labelled the tool picker
- `BoardPage` shows the whiteboard under "Back to your boards". Strokes are not saved yet ([#20](https://github.com/sparky9043/whiteboard-app/pull/20)).
- Home page title is now an `<h1>`.

### Tests
- Showing the whiteboard on `BoardPage` broke 4 tests in `boards.spec.tsx`:
  - jsdom has no real `<canvas>`, so Konva crashed while rendering ("Cannot set properties of null (setting 'imageSmoothingEnabled')")
  - React Router then replaced the page with its error screen
- Fix: `vi.mock('../components/WhiteBoard', ...)` swaps in a placeholder `<div data-testid="whiteboard">` for these tests, which are about fetching and navigation, not drawing.
- Two new checks: the whiteboard appears on a loaded board, and doesn't appear on the "Board not found" screen. Removing it from `BoardPage`, or showing it on the error screen, each fails a test.
- Client tests: 32/32 passing ([#20](https://github.com/sparky9043/whiteboard-app/pull/20)).

### Whiteboard: pen colours and cleanup
- Moved the `Tool` and `LineData` types into `client/src/types/boards.types.ts`.
- `WhiteBoard.tsx` now imports `useState` and `useRef` by name instead of `React`, and undo no longer copies the array before `slice` (`slice` already returns a new one).
- Pen colours:
  - every line stores its own `color`, drawn with `stroke={line.color}`
  - a colour wheel (`<input type="color">`) picks it
  - the earlier named-colour dropdown was removed
- The `console.log(lines)` that was removed earlier came back with these edits, and was removed again.

### Styling: Tailwind and the Stitch design
- Installed Tailwind CSS v4 with the `@tailwindcss/vite` plugin. Stitch design exports are kept in `client/design/` (gitignored).
- Applied the Stitch "PixelBoard" design to the home page ([#21](https://github.com/sparky9043/whiteboard-app/pull/21)):
  - `index.css`: the design's colours, spacing, fonts, text sizes and offset shadows as Tailwind v4 `@theme` tokens, translated from Stitch's Tailwind v3 config; body styles; a `pixel-button` utility for the raised buttons. Tailwind's reset (Preflight) is now on.
  - `index.html`: JetBrains Mono, Space Mono and the Material Symbols icon font from Google Fonts; title "PixelBoard"; removed a broken stylesheet link.
  - `NavBar`: fixed header with the logo, nav links (the current page is highlighted) and an avatar. `Layout`: room for the fixed header, plus a footer.
  - `Home`: badge, "Welcome to PixelBoard", text, **Start Drawing** (→ `/dashboard/boards`) and **Sign In** (→ `/login`).
  - New `PixelPreview`: the design's 16×8 pixel-grid toy, rebuilt with React state (pen, erase, 4 colours, Clear, click and drag). It isn't saved anywhere.
  - New `Icon`: Material Symbols icons with `aria-hidden`, so an icon's name ("brush") doesn't end up in a button's name.
  - `routes.spec.tsx` now finds the home page by its "Welcome to PixelBoard" heading.
- Side effect of Preflight: pages that aren't styled yet (dashboard, board page) look plainer until they get the design.

### Login page redesign
- `Login.tsx` styled with the design: a dotted background, a card with an offset shadow, labelled inputs, and a **Submit** button.
- Fixes that came with it:
  - the error message is a `<p role="alert">` again (it had become an `<h2>`, which screen readers don't announce and the tests couldn't find)
  - `onSubmit={(e) => void handleSubmit(e)}` fixes a lint error that would have failed CI
  - the 4-second auto-hide moved into a `useEffect` with `clearTimeout`. Before, a second failed login within 4 seconds had its message wiped after about 1 second by the first error's timer.
- Tests: the 8 button lookups changed from "Log in" to "Submit" (7 in `login.spec.tsx`, 1 in `boards.spec.tsx`). Client tests: 32/32 passing.

### Creating boards: `POST /api/boards`
- New endpoint that creates a board owned by the logged-in user ([#22](https://github.com/sparky9043/whiteboard-app/pull/22)):
  - router: `requireAuth`, then `validateBody(NewBoardSchema)`; responds with 201
  - service: `createBoard(newBoard, userId)`; the title defaults to "Untitled board"
  - queries: `INSERT ... RETURNING`
- The owner always comes from the token, never the body. A body `ownerId` is stripped by `validateBody`, and a test checks that.
- New server type `NewBoardWithOwner` (what the service passes to the query). The server's board types now use `import type`.
- 8 new server tests:
  - the board is created and saved with the right owner, and appears in the list
  - default title, and title trimming
  - `ownerId` in the body is ignored
  - 401 without a token
  - 400 for a blank title or one over 100 characters
- Server tests: 28/28 passing.
- Client: a `NewBoard` type and `boardsService.createBoard()`, which sends the title in the body and the token in the `Authorization` header. It's ready for a "Create board" button. A request with no body at all gets a 400, so it always sends at least `{}`.

### Learning
- How react-konva works:
  - `<Stage>` is a `<div>`, each `<Layer>` is its own `<canvas>`, and `<Line>` is only painted onto it
  - the `lines` state array *is* the drawing
- Why undoing an eraser stroke brings the ink back.
- Tailwind v3 (Stitch's CDN config) compared with v4 (`@theme` in CSS), and why a class silently does nothing when its token is missing.
- Why a bare `setTimeout` in an event handler can clear the wrong message, and how a `useEffect` cleanup fixes it.

### Docs
- `CLAUDE.md`: new Deployment and Whiteboard sections, the jsdom canvas note for tests, the CI deploy job, `/api/health`, and the roadmap ([#20](https://github.com/sparky9043/whiteboard-app/pull/20)).
- `CLAUDE.md`: `POST /api/boards` in the API table, types and roadmap ([#22](https://github.com/sparky9043/whiteboard-app/pull/22)).
- `CLAUDE.md`: a new Styling section (Tailwind v4 `@theme`, Stitch tokens, Preflight, icons, fonts, missing tokens to add); whiteboard colours; the error-message and auto-hide conventions; the "Submit" button in tests; and moved the general client conventions out of the Whiteboard section. This log: the rest of today's work.

