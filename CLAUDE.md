# CLAUDE.md

Guidance for Claude Code sessions in this repository. Read this first; it records decisions that
are not obvious from the code. Keep it up to date when a decision changes or a phase is finished.

## Project

A live collaborative whiteboard web app (eventually for teachers and students). The backend is in
`server/`. `client/` holds the React + Vite frontend: a nav bar, a placeholder home page, and a
login page that posts to `/api/login` (the token is not stored yet). No board UI yet.

The owner is learning as they build. Explain the reasoning behind suggestions, keep solutions
simple, and build one small feature at a time.

## How to work with the owner

- **Show proposals before editing** when asked ("show me", "no PR"). Present code in code blocks,
  marking changes with comments (`// CHANGED:` / `// ADDED:`), with the current version first when
  reviewing their code. Only change files or open a PR when they say so.
- **All changes go through pull requests into `main`.** Never commit directly to `main`.
  Start each change from the latest `main`.
- **Before pushing:** in `server/`, `npm run lint`, `npx tsc` and `npm run test` must pass; in
  `client/`, `npm run lint`, `npx tsc -b`, `npm run test` and `npm run build` must pass.
- **Verify behaviour, don't assume it.** Run the code against a real Postgres where possible,
  and report what was actually observed (status codes, responses), including failures.
- **Keep it simple.** Prefer the smallest working version; avoid new libraries unless needed.
- Scan the latest `main` before reviewing; the owner often commits their own changes directly.

## Server commands (run in `server/`)

| Command | What it does |
|---|---|
| `npm start` | Run the server with `.env` (Supabase) |
| `npm run dev` | Run with `.env.dev` (local DB), with morgan request logging |
| `npm run test` | All tests, one file at a time (`--test-concurrency=1`) |
| `npm run test:users` / `npm run test:login` | One test file |
| `npm run lint` | ESLint |
| `npx tsc` | Type-check only (`noEmit`; there is no build step) |

## Client (`client/`)

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server; proxies `/api` to the backend at `http://localhost:3000` |
| `npm run test` | Vitest, runs once (`vitest run`) |
| `npm run test:watch` | Vitest in watch mode |
| `npm run lint` | ESLint |
| `npx tsc -b` | Type-check (project references: `tsconfig.app.json` + `tsconfig.node.json`) |
| `npm run build` | `tsc -b && vite build` into `dist/` |
| `npm run preview` | Serve the built `dist/` |

- React 19, Vite 8, TypeScript (`strict: true` in `tsconfig.app.json`). Files are `.tsx`/`.ts`.
  Runtime deps: `react-router` (v8, **Data mode**, not Framework mode) and `axios`.
- Vite DevTools was removed from `vite.config.ts` and `package.json` on purpose; don't re-add it.
- `tsconfig.app.json` covers `src/` (types `vite/client`, `vitest/globals`); `tsconfig.node.json`
  covers `vite.config.ts` and `vitest.config.ts`. A new root-level `.ts` config file must be added
  to `tsconfig.node.json` `include`, or type-checked linting fails with "not found by the project
  service".
- ESLint (`eslint.config.js`, plain `.js` works because `package.json` has `"type": "module"`)
  mirrors `server/eslint.config.mjs`: `recommendedTypeChecked` with `projectService`,
  `@stylistic/semi`, the same rule overrides, plus the React Hooks / React Refresh plugins and
  browser globals. Lints `**/*.{ts,tsx}`, including the config files; ignores `dist`.
- Semicolons are required in `.ts`/`.tsx` (`npm run lint -- --fix` adds missing ones).
- CI runs the client's lint and tests (see CI below).

### Client structure

```text
client/src/
├── main.tsx               # createRoot + <RouterProvider router={AppRouter} /> (from 'react-router/dom')
├── AppRouter.tsx          # createBrowserRouter(routes)
├── routes.tsx             # the route list (RouteObject[]), shared by the app and the tests
├── components/            # Layout.tsx (NavBar + <main><Outlet /></main>), NavBar.tsx (NavLinks)
├── pages/                 # one component per route: Home.tsx, Login.tsx
├── services/<name>.service.ts   # HTTP calls via axios (auth.service.ts: login)
├── types/<name>.types.ts        # LoginCredentials, LoginResponse
├── index.css              # small CSS reset
└── tests/                 # <name>.spec.tsx, setup.ts
```

- Routes: `/` renders `Layout`; children are `{ index: true, element: <Home /> }` and
  `{ path: 'login', element: <Login /> }` (child paths have no leading slash). New pages go in
  `pages/` and are added as children of the layout route.
- `routes.tsx` is separate from `AppRouter.tsx` because `react-refresh/only-export-components`
  fails lint when a `.tsx` file exports both components and other values; it also lets tests
  build a memory router from the same routes.
- Use `<NavLink>`/`<Link>` for navigation (no full reload). `NavLink` sets `aria-current="page"`
  on the active link; `NavLink to="/"` is only active on `/` itself.
- **Flow: page → service.** Pages hold state and UI; services make the HTTP request and return
  `response.data` typed with `axios.post<T>` (pages never read axios response objects). Same idea
  as the server's "types enter at the queries layer".
- Forms use controlled inputs (`useState`) with `<label htmlFor>` + `id`. Submit handlers are
  `async` and attached as `onSubmit={(e) => void handleSubmit(e)}` (required by
  `@typescript-eslint/no-misused-promises`). They call `event.preventDefault()` first.
- Errors: never rethrow inside an event handler's `catch` (nothing catches it). Store a message in
  state and render it in `<p role="alert">`. Server errors are read with
  `axios.isAxiosError<{ error: { message: string } }>(error) && error.response` →
  `error.response.data.error.message`; anything else shows a generic "Something went wrong" message.
- Client types are separate copies of the server's (e.g. `LoginCredentials`); keep them in sync by hand.
- Use `React.SubmitEvent<HTMLFormElement>` for form submit events (`FormEvent` is deprecated in
  React 19's types).

### Client testing

- Vitest + jsdom + Testing Library + jest-dom + `@testing-library/user-event`, configured in
  `vitest.config.ts` (separate from `vite.config.ts`, so the proxy doesn't apply to tests).
  `globals: true`, so `describe`/`it`/`expect`/`vi` need no import. `src/tests/setup.ts` adds
  jest-dom matchers and runs `cleanup()` after each test.
- One spec file per page or feature in `src/tests/`: `routes.spec.tsx` (which URL shows which
  page, nav links, navigation), `login.spec.tsx` (form, typing, submit outcomes).
- Test what the user sees: query by role, label or text (`getByRole`, `getByLabelText`); use
  `findBy...` (awaited) for things that appear after a request, `queryBy...` to assert absence.
- User actions: `const user = userEvent.setup()` before `render`, then `await user.type/click`.
- Routing tests render `createMemoryRouter(routes, { initialEntries: [path] })` via a `renderAt`
  helper, not the browser router.
- **No real network in tests.** Fake requests with `vi.spyOn(axios, 'post')` +
  `mockResolvedValueOnce` / `mockRejectedValueOnce`, with `afterEach(() => vi.restoreAllMocks())`.
  Don't use `vi.mock('axios')`: it fakes `axios.isAxiosError` too, breaking error handling. For
  server errors, reject with a real `new AxiosError(msg, code, undefined, undefined, response)`.
  Spying works through the service layer because every file shares the same `axios` object.
- Check a new test by breaking the code on purpose: it should fail when the behaviour it covers
  is removed.
- Canvas drawing (react-konva) can't be tested in jsdom; keep stroke logic in plain functions and
  test those.

## Server stack

- Node 22 runs `.ts` files directly (type stripping). No build step, no `tsx`.
- Express 5 (async errors are forwarded to the error handler automatically; no try/catch needed in
  routes or middleware).
- PostgreSQL via `pg` with raw, parameterized SQL (no ORM). Production DB is Supabase.
- Zod 4 (`import * as z from 'zod'`), bcrypt, jsonwebtoken, dotenv, morgan.
- Tests: Node's built-in test runner (`node:test`) + supertest. Not Vitest (Vitest is client-only).
- ESLint with typescript-eslint type-checked rules and `@stylistic/semi`.

## TypeScript gotchas (because Node strips types at runtime)

- Type-only imports **must** use `import type { X }`. A plain `import { X }` of a type crashes at
  startup ("does not provide an export named X"), even though `tsc` passes.
- Don't use `enum`, `namespace`, or constructor parameter properties (`constructor(public x)`);
  they can't be stripped. Declare class fields explicitly instead.
- Import paths include the `.ts` extension (`../utils/config.ts`).
- CommonJS libraries use default imports (`import jwt from 'jsonwebtoken'`). `pg` supports
  `import { Pool } from 'pg'`.
- ESLint forbids using untyped values without a type (`no-unsafe-assignment`), e.g. supertest's
  `response.body` needs `as SomeType`.

## Structure and naming

```text
server/src/
├── app.ts                 # express app: morgan (dev only), express.json(), routers, errorHandler last
├── index.ts               # starts the server
├── db/pool.ts             # the single shared pg Pool
├── db/schema.sql          # table definitions (source of truth; CI runs it)
├── routes/<name>.router.ts
├── services/<name>.service.ts
├── queries/<name>.queries.ts
├── schemas/<name>.schema.ts   # Zod schemas
├── types/<name>.types.ts
├── errors/http.errors.ts
├── utils/                 # config.ts, logger.ts, middleware.ts, password.ts
└── tests/                 # <name>.spec.ts, helper.ts
```

- File names: `<name>.<kind>.ts`, plural feature names (`users.router.ts`, `users.service.ts`).
- Modules export a default object of functions (`export default { getAllUsers, createUser }`).
- **Flow: router → service → queries.**
  - Router: reads the request, validates, calls the service, sends the response and status.
  - Service: business logic, decides what errors mean (e.g. no row → `NotFoundError`), hashing.
  - Queries: SQL only. Return `undefined` for "no row"; don't throw HTTP errors here.
- Future Socket.IO handlers must call the same services as the HTTP routes (rules written once).

## Database conventions

- IDs are UUIDs: `uuid PRIMARY KEY DEFAULT gen_random_uuid()`. Validate route ids with
  `z.uuid().safeParse(id)` and throw `BadRequestError` before querying (Postgres throws a 500-level
  error for non-UUID input otherwise).
- Always parameterized SQL (`$1, $2`), never string interpolation. End queries with `;`.
- Columns are snake_case; rename to camelCase in SQL (`created_at AS "createdAt"`).
- Types enter at the queries layer: `pool.query<PublicUser>(...)`. Write
  `Promise<X | undefined>` on single-row queries (`noUncheckedIndexedAccess` is off).
- **Never select `password_hash`** except in `getUserWithPasswordHashByUsername` (login only).
  Public queries list columns explicitly; never `SELECT *`. Types don't strip extra fields at
  runtime, so the SQL column list is what keeps hashes out of responses.
- `RETURNING id, username, created_at AS "createdAt"` on inserts.
- Duplicate username currently surfaces as a 500 (pg error code `23505`); planned: map to
  `ConflictError` (409) in the queries layer.
- When adding tables, add them to `db/schema.sql` (with `IF NOT EXISTS`) and update
  `tests/helper.ts` `resetDatabase` (use `TRUNCATE ... CASCADE` once foreign keys exist).

## Types

- `PublicUser` { id, username, createdAt }: safe to send to clients.
- `UserWithPasswordHash` extends `PublicUser` with `passwordHash`: server-internal only.
- `NewUser`, `LoginCredentials`: inferred from Zod schemas (`z.infer<typeof Schema>`).
- `NewUserWithPasswordHash`: what the service passes to the insert query.

## Validation and errors

- Request bodies: `middleware.validateBody(Schema)` on the route. It replaces `req.body` with the
  parsed result (unknown fields stripped) and types `req.body` in the handler without a cast.
  Its params type is `Record<string, string>` (not `unknown`) so routes with `:id` keep typed params.
- Signup rules: username trimmed, 3–30 chars; password 8–72 chars (bcrypt's 72-byte limit).
  Login schema only requires non-empty fields.
- Custom errors in `errors/http.errors.ts`, all extending `HttpError` (status required, `name` set):
  `BadRequestError` 400, `UnauthorizedError` 401, `ForbiddenError` 403, `NotFoundError` 404,
  `ConflictError` 409. Subclasses have fixed statuses; only the message is customizable.
- `errorHandler` order: log → `headersSent` → `ZodError` (400) → `HttpError` (own status/message)
  → generic 500 "Internal Server Error" (never leak internal messages). Response shape is always
  `{ error: { message } }`. New error categories go above the 500 catch-all, each with `return`.
- Known gap: malformed JSON bodies (`express.json()` sets `err.status === 400`) still become 500.

## Auth

- Passwords: `utils/password.ts` (`password.hash`, `password.compare`, `SALT_ROUNDS = 10`).
  Don't call bcrypt directly anywhere else.
- Login: `POST /api/login` → `{ token, id, username }`. Same `UnauthorizedError("Invalid username
  or password")` for unknown user and wrong password (don't reveal which usernames exist).
- JWT payload `{ id, username }` only (roles will be per board, looked up in the DB).
  `expiresIn` is a number of seconds: `60 * 60` = 1 hour. Signed with `JWT_SECRET`.
- Planned: move signing/verifying into `utils/token.ts` (`token.sign`, `token.verify`).
- `middleware.tokenExtractor` exists (reads `Authorization: Bearer <token>` into
  `res.locals.token`, `null` if absent; never rejects) but is **not mounted yet**.
  Planned: `requireAuth` (verifies, throws 401) on protected routes only.
- The owner wants features built **without auth first**, designed so auth can be added later
  without breaking anything (see Roadmap).
- **Client token storage (recommended plan, not built or final yet):** after login, store
  `{ token, id, username }` in `localStorage` under one key, through a single module
  (save/load/clear) that nothing else bypasses, keep the logged-in user in React state, then `navigate('/', { replace: true })`.
  Clear the user and go to `/login` on a 401; add a Logout button. Before real teachers/students
  use the app, move to httpOnly cookies (server sets the cookie; only that module and the server
  change). Never use `dangerouslySetInnerHTML` (XSS could read the token).

## Environments and config

- `utils/config.ts` loads `.env.test` when `NODE_ENV=test`, `.env.dev` when `NODE_ENV=dev`,
  otherwise `.env`. All three are gitignored. Missing file → nothing loaded (env vars still apply).
- Variables: `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PWD`, `DB_DATABASE`,
  `DB_SSL` (SSL on unless `"false"`), `JWT_SECRET`.
- `.env` = Supabase (SSL on). `.env.dev` / `.env.test` = local Postgres (`DB_SSL=false`).
- Currently dev and test share the same local database on purpose (owner's choice for now).
  Tests truncate tables, so running tests wipes dev data. **Never point tests at Supabase.**
- Supabase has RLS enabled on `users`; the backend connects as the table owner, so it's unaffected.

## Server testing

- Tests hit a real Postgres. `tests/helper.ts`: `resetDatabase()` (truncate) and `seedUsers()`
  (alice and bob, both `password123`, inserted directly with a hash). Called in `beforeEach`;
  `after` calls `pool.end()`.
- `--test-concurrency=1` is required: test files share one database and would wipe each other's
  data if run in parallel.
- Check the database directly with `pool.query` when verifying writes (e.g. hashed password stored).
- `users.spec.ts` uses `supertest(app)`; `login.spec.ts` uses `supertest.agent(app)` (for protected
  routes later: ``agent.set("Authorization", `Bearer ${token}`)``).

## CI (`.github/workflows/pipeline.yml`)

- Runs on push to `main` and on PRs into `main`. Two jobs: `deployment_pipeline` (server) and
  `client`.
- The server job starts a `postgres:16` service container (`whiteboard_test`, user/password `postgres`), sets the
  DB variables plus `DB_SSL=false` and a throwaway `JWT_SECRET` in `env:`, runs `npm ci`, lint,
  `psql -f src/db/schema.sql`, then `npm test`. There is no `.env.test` in CI.
- New tables must be in `schema.sql` or CI tests will fail.
- A second job, `client`, runs in parallel in `client/` (no database): `npm ci`, `npm run lint`,
  `npm test`. Not yet in CI: `npx tsc -b` and `npm run build`.

## Current API

| Method | Path | Notes |
|---|---|---|
| GET | `/` | Health check, returns `ok` |
| GET | `/api/users` | All users (public fields). Dev helper; protect or remove once auth is used |
| GET | `/api/users/:id` | 400 if not a UUID, 404 if no user |
| POST | `/api/users` | Signup `{ username, password }` → 201 public user |
| POST | `/api/login` | `{ username, password }` → `{ token, id, username }` |

## Roadmap (simplest live-whiteboard MVP, no teacher/student roles yet)

Goal: a user creates a whiteboard, shares its link (the board's UUID), and everyone on the board
sees strokes appear live. HTTP loads existing state; Socket.IO carries live changes.

1. **Boards over HTTP** (next): `boards` table (`id`, `title`, `owner_id` nullable, `created_at`).
   `POST /api/boards`, `GET /api/boards`, `GET /api/boards/:id`, `DELETE /api/boards/:id`.
   First step: `POST /api/boards` + `GET /api/boards/:id`, with tests.
2. **Strokes over HTTP**: `strokes` table (`board_id` → boards ON DELETE CASCADE, `points` jsonb,
   `color`, `width`, `created_by` nullable, `created_at`, index on `board_id`).
   `GET /api/boards/:id` returns the board with its strokes; temporary
   `POST /api/boards/:id/strokes` to get saving working before sockets.
3. **Socket.IO**: attach to the HTTP server in `index.ts`; `board:join` (rooms),
   `stroke:create` → save via the same service → broadcast `stroke:created`. Tests with
   `socket.io-client`.
4. **Frontend** in `client/`: React + Vite + TS, React Router (Data mode), axios, react-konva,
   socket.io-client. Done: tooling, layout + nav bar, login form calling `/api/login` with error
   messages. Next: store the user/token and redirect after login, then logged-in nav
   (username + Logout), then board pages.
5. **Polish**: live stroke previews, undo own stroke, clear board, presence, colors/widths.
6. **Later**: auth on boards, teacher/student roles (per-board membership), classrooms.

**Auth-later design rules** (so login can be added without breaking anything):
- Owner/author columns are nullable for now (`owner_id`, `created_by`).
- Services take the acting user's id as a parameter (`createBoard(data, userId)`); routes pass
  `null` until `requireAuth` exists, then pass the real id. Services and queries don't change.

Not planned for the MVP: Redis, CRDTs/Yjs, a separate WebSocket server, an ORM, microservices.
