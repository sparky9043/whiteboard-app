# CLAUDE.md

Guidance for Claude Code sessions in this repository. Read this first; it records decisions that
are not obvious from the code. Keep it up to date when a decision changes or a phase is finished.

## Project

A live collaborative whiteboard web app (eventually for teachers and students). The backend is in
`server/`. `client/` holds the React + Vite frontend, styled with Tailwind v4 and a Stitch design
("PixelBoard"): a fixed header and footer, a designed home page, a styled login page that stores
the user in `localStorage` and redirects to `/dashboard`, and a (still unstyled) Dashboard
that lists the user's boards (`/dashboard/boards`) and opens one board
(`/dashboard/boards/:id`), fetched with TanStack Query. The board page has a react-konva
whiteboard (pen, eraser, undo, colour wheel) that only lives in the browser: strokes are not
saved yet. The
server has users, login (JWT), and read-only boards endpoints (`GET /api/boards`,
`GET /api/boards/:id`) and `POST /api/boards` (create), all behind `requireAuth`. The app has
no "Create board" button yet (`boards.service.ts` `createBoard` is ready for it).
Deployed on Render as one service: Express serves the API and the built React app.

`PROGRESS.md` is a dated log of what was built each day (from the commit history). Add to it when
a day's work is merged.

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
- **Owner's PR loop:** Claude works on its session branch (e.g. `claude/clever-turing-m47mzd`) and
  opens a PR; the owner reviews, merges, runs `git pull` on local `main`, and deletes the remote
  branch. So after a merge the branch is usually gone: recreate it from the latest `main` for
  the next change (never reuse merged history). One PR at a time per branch.
- When asked to **explain or compare**, answer without changing files. When asked to "show me",
  verify the code in a throwaway copy (lint, types, tests, real Postgres) before presenting it.

## Server commands (run in `server/`)

| Command | What it does |
|---|---|
| `npm start` | Run the server with `NODE_ENV=production` and `.env` (Supabase) |
| `npm run dev` | Run with `.env.dev` (local DB), with morgan request logging |
| `npm run test` | All tests, one file at a time (`--test-concurrency=1`) |
| `npm run test:users` / `test:login` / `test:boards` | One test file |
| `npm run lint` | ESLint |
| `npx tsc` | Type-check only (`noEmit`; there is no build step) |
| `npm run check` | `lint` then `test` |
| `npm run ship` | `check`, then `git push` (the owner's shortcut for direct pushes) |
| `bash build_step.sh` | Production build: installs both, builds the client, moves `client/dist` to `server/dist` (see Deployment) |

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
| `npm run check` | `lint` then `test` |
| `npm run ship` | `check`, then `git push` |

- React 19, Vite 8, TypeScript (`strict: true` in `tsconfig.app.json`). Files are `.tsx`/`.ts`.
  Runtime deps: `react-router` (v8, **Data mode**, not Framework mode), `axios`,
  `@tanstack/react-query` (v5) for fetching server data, and `konva` + `react-konva` for the
  whiteboard. Styling: `tailwindcss` v4 via the `@tailwindcss/vite` plugin (in `vite.config.ts`).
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
├── main.tsx               # QueryClientProvider (one QueryClient) around <RouterProvider router={AppRouter} />
├── AppRouter.tsx          # createBrowserRouter(routes)
├── routes.tsx             # the route list (RouteObject[]), shared by the app and the tests
├── components/            # Layout.tsx (fixed NavBar, <main className="pt-16"><Outlet /></main>, footer),
│                          #   NavBar.tsx (logo, NavLinks, avatar), Icon.tsx (Material Symbols),
│                          #   PixelPreview.tsx (home page pixel-grid toy, not saved),
│                          #   WhiteBoard.tsx (react-konva drawing board, shown on BoardPage)
├── pages/
│   ├── Home.tsx, Login.tsx
│   └── Dashboard/         # a page made of several components gets its own folder
│       ├── Dashboard.tsx  # heading, links ("View Board" → boards), <Outlet />
│       ├── BoardList.tsx  # /dashboard/boards: useQuery(['boards']) → <ul> of BoardItem
│       ├── BoardItem.tsx  # one <li>: title as <Link> to the board + readable created date
│       └── BoardPage.tsx  # /dashboard/boards/:id: useQuery(['boards', id]) → title, date, <WhiteBoard />
├── services/<name>.service.ts   # HTTP calls via axios (auth.service.ts: login;
│                                #   boards.service.ts: getBoards, getBoardById, createBoard)
├── types/<name>.types.ts        # users.types.ts: LoginCredentials, LoginResponse;
│                                #   boards.types.ts: Board, NewBoard, LineData
├── utils/userStorage.ts   # the only code that touches localStorage: saveUser/loadUser/clearUser
├── utils/formatDate.ts    # ISO string → "Dec 2, 2026, 5:18 AM" (viewer's locale)
├── index.css              # @import "tailwindcss" (with Preflight) + the design's @theme tokens
└── tests/                 # <name>.spec.tsx, setup.ts
```

- Routes: `/` renders `Layout`; children are `{ index: true, element: <Home /> }`,
  `{ path: 'login', element: <Login /> }` and `{ path: 'dashboard', element: <Dashboard /> }`
  (child paths have no leading slash). New pages go in `pages/` and are added as children of the
  layout route. `/dashboard` is not protected yet (a logged-out user can open it).
- Dashboard's children: `{ path: 'boards', children: [{ index: true, element: <BoardList /> },
  { path: ':id', element: <BoardPage /> }] }`. `boards` has **no element** on purpose: a route
  without one just renders `<Outlet />`, so exactly one child (the list *or* one board) fills
  Dashboard's `<Outlet />` and the board replaces the list. If `boards` had `element: <BoardList />`,
  `:id` would render inside the list instead.
- Naming: `BoardItem` is the list row (`<li>`); a whole page for one route is `<Name>Page`
  (`BoardPage`). Component names match their file names.
- Login success: `userStorage.saveUser(user)` then `void navigate('/dashboard', { replace: true })`
  (`replace` keeps `/login` out of history; `void` because v8's `navigate` may return a Promise).
- `routes.tsx` is separate from `AppRouter.tsx` because `react-refresh/only-export-components`
  fails lint when a `.tsx` file exports both components and other values; it also lets tests
  build a memory router from the same routes.
- Use `<NavLink>`/`<Link>` for navigation (no full reload). `NavLink` sets `aria-current="page"`
  on the active link; `NavLink to="/"` is only active on `/` itself.
- **Flow: page → service.** Pages hold state and UI; services make the HTTP request and return
  `response.data` typed with `axios.post<T>` / `axios.get<T>` (pages never read axios response
  objects). Same idea as the server's "types enter at the queries layer".
- **Server data is read with TanStack Query** (`useQuery({ queryKey, queryFn })`), not
  `useEffect` + `useState`.
  - One `QueryClient`, created once in `main.tsx` (outside any component). Its `retry` rule only
    retries when the server didn't answer or answered 5xx; a 4xx (401, 404) shows its error at
    once instead of after ~7 s of retries.
  - Query keys: `['boards']` for the list, `['boards', id]` for one board. They share the
    `'boards'` prefix so one `invalidateQueries({ queryKey: ['boards'] })` will refresh both
    after creating/renaming boards later.
  - Handle the states in order: `isPending` → loading text, `isError` → `<p role="alert">`,
    empty → a message, then the data. After the first two checks TypeScript knows `data` is
    defined, so no `?.` is needed.
  - Lists use the item id as `key`.
- Protected requests: `boards.service.ts` builds the header with `authHeader()`, which reads the
  saved user through `userStorage` and returns the `Authorization: Bearer <token>` header, or throws
  "You need to log in to see your boards." (no request is sent) when nobody is logged in.
- Read route params with `useParams()`; on a `':id'` route, `useParams() as { id: string }`.
- Dates from the API are ISO strings: show them with `utils/formatDate.ts` inside
  `<time dateTime={iso}>`.

- Forms use controlled inputs (`useState`) with `<label htmlFor>` + `id`. Submit handlers are
  `async` and attached as `onSubmit={(e) => void handleSubmit(e)}` (required by
  `@typescript-eslint/no-misused-promises`). They call `event.preventDefault()` first.
- Errors: never rethrow inside an event handler's `catch` (nothing catches it). Store a message in
  state and render it in `<p role="alert">` (not a heading: `role="alert"` is what screen readers
  announce and what tests look for).
- Auto-hiding a message: use a `useEffect` on the message that starts a `setTimeout` and returns
  `() => clearTimeout(timer)` (as in `Login.tsx`, 4 s). A bare `setTimeout` in the handler leaks
  timers, and an older timer wipes a newer message early. Server errors are read with
  `axios.isAxiosError<{ error: { message: string } }>(error) && error.response` →
  `error.response.data.error.message`; anything else shows a generic "Something went wrong" message.
- Client types are separate copies of the server's (e.g. `LoginCredentials`, `Board`); keep them
  in sync by hand. Fields that are `Date` on the server are `string` on the client (JSON has no
  Date type), e.g. `Board.createdAt`.
- Use `React.SubmitEvent<HTMLFormElement>` for form submit events (`FormEvent` is deprecated in
  React 19's types).

### Styling (Tailwind v4 + the Stitch design)

- Designs come from Google Stitch as HTML using Tailwind **v3** from a CDN with a
  `tailwind.config = {…}` script. The app uses **v4**: the theme lives in `src/index.css` inside
  `@theme { … }`, and each token creates classes: `--color-primary` → `bg-primary`/`text-primary`,
  `--spacing-gutter` → `gap-gutter`, `--font-body-md` → `font-body-md`, `--text-label-lg` (+
  `--text-label-lg--line-height`/`--font-weight`/`--letter-spacing`) → `text-label-lg`. Translate
  a Stitch config into `@theme` entries; then the design's class names work unchanged.
- **Only the tokens in use were added.** A Stitch class whose token is missing silently does
  nothing (no error). Currently missing but used by `Login.tsx`: `font-headline-lg`,
  `text-headline-lg` (32px/40px, -0.01em, 700, Space Mono) and `text-outline` (`#737686`).
  Add them to `@theme` when styling with them.
- Offset shadows: `shadow-pixel-sm`/`shadow-pixel`/`shadow-pixel-lg` (2/4/6px `#1b1b21`) and the
  `pixel-button` utility (`@utility`: lift on hover, press on click).
- `@import "tailwindcss"` includes **Preflight** (the reset); the design depends on it. Side effect:
  unstyled pages (Dashboard, board list, board page, whiteboard toolbar) render plain (headings
  at body size, no list bullets, native buttons look like text) until they are styled.
- Fonts (JetBrains Mono, Space Mono) and the Material Symbols icon font load from Google Fonts in
  `index.html`. Icons: `<Icon name="brush" />` renders the glyph with `aria-hidden="true"`, so the
  icon's name doesn't become part of a link's or button's accessible name (or break tests).
- `NavBar` styles the current page with `NavLink`'s `className={({ isActive }) => …}`. The header
  is `fixed` and 64px tall, so `Layout`'s `<main>` has `pt-16`.
- Stitch exports are kept in `client/design/` (gitignored). Don't copy Stitch's `<script>` logic
  as-is: rebuild interactions with React state (see `PixelPreview`).
- Not taken from Stitch on purpose: hidden scrollbars, dark mode.

### Whiteboard (`components/WhiteBoard.tsx`)

- react-konva: `<Stage>` creates a `<div>`, each `<Layer>` is its own `<canvas>`, and shapes like
  `<Line>` are not HTML elements, only painted onto their layer's canvas. **The `lines` state
  array is the drawing**: change the array and Konva repaints (undo = drop the last item).
- Types `Tool` and `LineData` live in `types/boards.types.ts`.
- `lines: { tool: 'pen' | 'eraser', points: number[], color: string }[]`. Each line keeps the pen
  colour it was drawn with (`stroke={line.color}`), chosen with an `<input type="color">` (colour
  wheel; default `#000000`). The tool is still a `<select>`. `points` is a flat list of pairs
  `[x1, y1, x2, y2, …]` in board coordinates (`getPointerPosition()`, (0,0) = board's top-left).
  Mouse down adds a line with one point; move (while `isDrawing.current`) appends `[x, y]` to the
  last line, building new arrays; up/leave sets `isDrawing.current = false`.
- The eraser is a stroke too, drawn with `globalCompositeOperation: 'destination-out'` (it cuts
  see-through holes in what is already on the layer). Undoing an eraser stroke brings the ink back.
- `onMouseLeave={handleMouseUp}` is required: a release outside the Stage is not seen, and the
  line would keep following the mouse when it comes back.
- The board is a fixed 800×500 (`BOARD_WIDTH`/`BOARD_HEIGHT`) with a border, not sized from the
  window. Keep a fixed board size when strokes are saved/shared, so coordinates mean the same
  thing on every screen.
- Strokes are local only for now (lost on refresh). Next: save them (roadmap step 2). When saved,
  `color` must be stored too (the `strokes` table plan already has a `color` column).
- The toolbar is not styled with the design yet.

### Client testing

- Vitest + jsdom + Testing Library + jest-dom + `@testing-library/user-event`, configured in
  `vitest.config.ts` (separate from `vite.config.ts`, so the proxy doesn't apply to tests).
  `globals: true`, so `describe`/`it`/`expect`/`vi` need no import. `src/tests/setup.ts` adds
  jest-dom matchers and runs `cleanup()` after each test.
- One spec file per page or feature in `src/tests/`: `routes.spec.tsx` (which URL shows which
  page, nav links, navigation; the home page is found by its "Welcome to PixelBoard" heading),
  `login.spec.tsx` (form, typing, submit outcomes; the button is named **"Submit"**, so tests use
  `getByRole('button', { name: /submit/i })`),
  `boards.spec.tsx` (board list and single board page: fetching, token header, loading, empty,
  error and logged-out states, list → board → back).
- Components that use `useQuery` must render inside a `QueryClientProvider`. `boards.spec.tsx`'s
  `renderAt(path)` wraps the real `routes` in a **new** `QueryClient({ defaultOptions: { queries:
  { retry: false } } })` per test, so no cached data leaks between tests and errors show at once.
- `boards.spec.tsx` fake data uses the server's seed users and board titles ("Alice's math board",
  …). Helpers: `mockBoardsApi(boards)` answers `GET /api/boards` and `GET /api/boards/:id` by
  URL (404 for unknown ids); `serverError(status, message)` builds a real `AxiosError` in the
  server's `{ error: { message } }` shape. Log a user in by writing `loggedInUser` to
  `localStorage`.
- Test what the user sees: query by role, label or text (`getByRole`, `getByLabelText`); use
  `findBy...` (awaited) for things that appear after a request, `queryBy...` to assert absence.
- User actions: `const user = userEvent.setup()` before `render`, then `await user.type/click`.
- Routing tests render `createMemoryRouter(routes, { initialEntries: [path] })` via a `renderAt`
  helper, not the browser router. `login.spec.tsx` does the same with the **real** `routes`
  (`renderLogin()` starting at `/login`), because `Login` uses `useNavigate` and must be inside a
  router; it checks `router.state.location.pathname` to see where the user ended up. With real
  routes the nav bar is on screen too, so query by role (a "Login" link and a "Login" heading).
- `afterEach` also runs `localStorage.clear()` (jsdom's storage persists between tests).
- In "nothing happened" tests (e.g. failed login), `await` the visible outcome first (the alert),
  then assert absence (`localStorage` empty, still on `/login`).
- **No real network in tests.** Fake requests with `vi.spyOn(axios, 'post' | 'get')` +
  `mockResolvedValueOnce` / `mockRejectedValueOnce` (or `mockImplementation` by URL), with
  `afterEach(() => vi.restoreAllMocks())`.
  Don't use `vi.mock('axios')`: it fakes `axios.isAxiosError` too, breaking error handling. For
  server errors, reject with a real `new AxiosError(msg, code, undefined, undefined, response)`.
  Spying works through the service layer because every file shares the same `axios` object.
- Check a new test by breaking the code on purpose: it should fail when the behaviour it covers
  is removed.
- **jsdom has no real `<canvas>`**: `getContext('2d')` returns `null`, so Konva throws "Cannot set
  properties of null (setting 'imageSmoothingEnabled')" while rendering, and React Router's error
  screen replaces the page. Tests that render `BoardPage` replace the whiteboard with
  `vi.mock('../components/WhiteBoard', () => ({ default: () => <div data-testid="whiteboard">… }))`
  (in `boards.spec.tsx`; `vi.mock` is hoisted above the imports). Don't install a canvas package
  for these tests.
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
  they can't be stripped. Declare class fields explicitly instead. Exception: `.d.ts` files are
  types only and never loaded by Node, so `types/express.d.ts` uses `declare global { namespace
  Express { interface Locals { ... } } }` to type `res.locals` (`token`, `user`).
- With middleware between the path and the handler (`get("/:id", requireAuth, handler)`), Express
  types `req.params.id` as `string | string[]`. Validate with `z.uuid().safeParse(req.params.id)`
  and pass on `result.data` (a checked `string`) instead of destructuring `req.params`.
- Annotate return types when inference is wrong or too loose (single-row queries:
  `Promise<X | undefined>`); otherwise let TypeScript infer them.
- Import paths include the `.ts` extension (`../utils/config.ts`).
- CommonJS libraries use default imports (`import jwt from 'jsonwebtoken'`). `pg` supports
  `import { Pool } from 'pg'`.
- ESLint forbids using untyped values without a type (`no-unsafe-assignment`), e.g. supertest's
  `response.body` needs `as SomeType`.

## Structure and naming

```text
server/src/
├── app.ts                 # morgan (dev only), json, tokenExtractor, /api routes, /api 404, React app, errorHandler
├── index.ts               # starts the server
├── db/pool.ts             # the single shared pg Pool
├── db/schema.sql          # table definitions (source of truth; CI runs it)
├── routes/<name>.router.ts
├── services/<name>.service.ts
├── queries/<name>.queries.ts
├── schemas/<name>.schema.ts   # Zod schemas
├── types/<name>.types.ts
├── errors/http.errors.ts
├── types/express.d.ts     # types for res.locals (token, user); types only
├── utils/                 # config.ts, logger.ts, middleware.ts, password.ts, token.ts
└── tests/                 # <name>.spec.ts, helper.ts
server/build_step.sh       # production build (Render's build command)
server/dist/               # build output: the client's built files (gitignored)
```

- File names: `<name>.<kind>.ts`, plural feature names (`users.router.ts`, `boards.service.ts`).
  Features so far: `users`, `login`, `boards`, `auth` (schema/types for the token payload).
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
- Tables: `users` and `boards` (`id`, `title`, `owner_id uuid REFERENCES users(id) ON DELETE SET
  NULL`, `created_at`).
- Lists get `ORDER BY` with a tie-breaker (`ORDER BY created_at, id`): without `ORDER BY` Postgres
  returns rows in any order (an `UPDATE` can move a row), and rows inserted in one statement share
  the same `now()` timestamp.
- When adding tables, add them to `db/schema.sql` (with `IF NOT EXISTS`) and make sure
  `tests/helper.ts` `resetDatabase` clears them. It runs `TRUNCATE TABLE users CASCADE;`, which
  also empties every table that references `users` (directly or through another table).
- Local databases (`.env.dev`, `.env.test`, Supabase) don't update themselves: run
  `psql ... -f src/db/schema.sql` against each after changing the schema (CI builds a fresh one).

## Types

- `PublicUser` { id, username, createdAt }: safe to send to clients.
- `UserWithPasswordHash` extends `PublicUser` with `passwordHash`: server-internal only.
- `NewUser`, `LoginCredentials`: inferred from Zod schemas (`z.infer<typeof Schema>`).
- `NewUserWithPasswordHash`: what the service passes to the insert query.
- `Board` { id, title, ownerId: string | null, createdAt }; `NewBoard` { title?: string } from
  `NewBoardSchema` (title trimmed, 1–100 chars, optional), the body of `POST /api/boards`.
- `NewBoardWithOwner` { title, ownerId }: what `boardsService.createBoard` passes to the insert
  query, after defaulting the title to "Untitled board" and taking the owner from the token.
- `TokenPayload` { id, username }: inferred from `TokenPayloadSchema` (`schemas/auth.schema.ts`).
  It is what a token contains, not a `PublicUser` (no `createdAt`).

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
- JWT payload `{ id, username }` only (roles will be looked up in the DB, not stored in the token,
  so a role change takes effect immediately). Expires in 1 hour. Signed with `JWT_SECRET`.
- `utils/token.ts` is the only code that uses `jsonwebtoken`:
  - `token.sign(payload)` copies **only** `id` and `username` into the token (types don't strip
    extra fields, so passing a whole user row must not leak `passwordHash`).
  - `token.verify(token)` checks signature and expiry, validates the payload with
    `TokenPayloadSchema`, and turns any failure into `UnauthorizedError("Invalid or expired token")`
    (jsonwebtoken's own errors would otherwise become 500s).
  - In a function that imports `token`, don't name a local variable `token` (it shadows the
    import and throws "Cannot access 'token' before initialization"); login uses `newToken`.
- Middleware (in `utils/middleware.ts`):
  - `tokenExtractor` is mounted for **every** request in `app.ts`, before the routers. It only
    copies the Bearer token into `res.locals.token` (`null` if absent) and never rejects.
  - `requireAuth` is added **per route** (`router.get("/", middleware.requireAuth, handler)`).
    No token → 401 "Token missing"; bad/expired → 401 "Invalid or expired token"; otherwise
    sets `res.locals.user = { id, username }`. Only read `res.locals.user` on such routes.
- The acting user's id always comes from `res.locals.user.id` (the verified token), never from the
  request body or URL. `validateBody` strips unknown fields, so a body `ownerId` can't override it.
- Board access rule (current): **any logged-in user** can open any board by id (shared-link
  model). Ownership/roles are not checked yet, by decision.
- Pinned for later (not now): a `role` column on `users` (`'student' | 'teacher' | 'admin'`,
  `text` + `CHECK`, default `'student'`, never settable at signup) for app-wide abilities, and a
  `board_members (board_id, user_id, role)` table for per-board permissions.
- **Client token storage (built):** `client/src/utils/userStorage.ts` stores
  `{ token, id, username }` in `localStorage` under `loggedInUser`; `Login` saves it and redirects
  to `/dashboard`. `boards.service.ts` sends it as `Authorization: Bearer <token>`. Not built yet
  (postponed to keep the MVP simple): a logged-in nav bar, Logout, clearing the user or
  redirecting on a 401 (the page just shows the error), protecting `/dashboard`. Before real
  teachers/students use the app, move to httpOnly cookies (only that module and the server
  change). Never use `dangerouslySetInnerHTML` (XSS could read the token).

## Deployment (Render, one web service)

- Render settings: Root Directory `server`; Build Command `bash build_step.sh`; Start Command
  `npm start` (sets `NODE_ENV=production`, so `.env`/Render variables and Supabase are used).
- `build_step.sh` (`set -euo pipefail`, runs from `server/`): `rm -rf dist/ ../client/dist/` →
  `npm ci` → `cd ../client && npm ci && npm run build` → `cd ../server` → `mv ../client/dist/ ./dist/`.
- **Don't set `NODE_ENV=production` in Render's environment variables**: `npm ci` would skip
  `devDependencies` and the client build (Vite, TypeScript) would fail. Only `npm start` sets it.
- `app.ts` order: `/api/health` → `/api/*` routers → `app.use('/api', …)` throws
  `NotFoundError("Unknown endpoint")` (JSON 404 for any other `/api` path) → **only if `server/dist`
  exists**: `express.static(dist)` and the SPA fallback `app.get('/{*splat}', …)` sending
  `index.html` (Express 5 syntax; `'*'` no longer works). The fallback is what makes refreshing
  `/dashboard/boards/<id>` or opening a shared link work: React Router routes in the browser, so
  the server must answer every page URL with `index.html`.
- In dev and tests `server/dist` doesn't exist, so the frontend isn't served by Express (use the
  Vite dev server on 5173, which proxies `/api`).
- Deploys are triggered by CI, not by Render's auto-deploy (turned off): the `deploy` job calls the
  Render deploy hook (repo secret `RENDER_DEPLOY_HOOK_URL`) after both test jobs pass on a push to
  `main` (see CI).
- Socket.IO (roadmap step 3) will run in this same service.

## Environments and config

- `utils/config.ts` loads `.env.test` when `NODE_ENV=test`, `.env.dev` when `NODE_ENV=dev`,
  otherwise `.env`. All three are gitignored. Missing file → nothing loaded (env vars still apply).
- Variables: `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PWD`, `DB_DATABASE`,
  `DB_SSL` (SSL on unless `"false"`), `JWT_SECRET`.
- `.env` = Supabase (SSL on). `.env.dev` / `.env.test` = local Postgres (`DB_SSL=false`).
- `.env.dev` and `.env.test` now point at **separate** local databases, so running tests no longer
  wipes dev data. Tests truncate tables: **never point tests at Supabase.**
- Supabase has RLS enabled on `users`; the backend connects as the table owner, so it's unaffected.

## Server testing

- Tests hit a real Postgres. `tests/helper.ts`:
  - `resetDatabase()`: `TRUNCATE TABLE users CASCADE;` (also clears `boards`).
  - `seedUsers()`: alice and bob, both `password123`, inserted directly with a hash.
  - `seedBoards()`: needs `seedUsers()` first; looks up the real user ids, then inserts 2 boards
    for alice ("Alice's math board", "Alice's science board") and 3 for bob ("Bob's history
    board", "Bob's art board", "Bob's music board"). Returns the created `Board[]`.
  Called in `beforeEach` (`boards.spec.ts` also seeds boards); `after` calls `pool.end()`.
- `--test-concurrency=1` is required: test files share one database and would wipe each other's
  data if run in parallel.
- Check the database directly with `pool.query` when verifying writes (e.g. hashed password stored).
- `users.spec.ts` uses `supertest(app)`; `login.spec.ts` and `boards.spec.ts` use
  `supertest.agent(app)`.
- Protected routes: `boards.spec.ts` has `loginAs(username)` (logs in through the real
  `POST /api/login` and returns the token) and ``.set("Authorization", `Bearer ${token}`)``. Auth
  failure cases: no token, tampered token, expired token (`jwt.sign(..., { expiresIn: -10 })`),
  token signed with another secret. `boardIdByTitle(title)` finds a seeded board's random id.
- Seeded rows share one `created_at`, so assert on *which* rows come back (sort before comparing)
  unless the test is specifically about ordering.

## CI (`.github/workflows/pipeline.yml`)

- Workflow "Deployment Pipeline"; runs on push to `main` and on PRs into `main`. Jobs: `server`
  and `client` run in parallel; `deploy` runs after both (`needs: [server, client]`).
- The server job starts a `postgres:16` service container (`whiteboard_test`, user/password `postgres`), sets the
  DB variables plus `DB_SSL=false` and a throwaway `JWT_SECRET` in `env:`, runs `npm ci`, lint,
  `psql -f src/db/schema.sql`, then `npm test`. There is no `.env.test` in CI.
- New tables must be in `schema.sql` or CI tests will fail.
- The `client` job runs in `client/` (no database): `npm ci`, `npm run lint`, `npm test`,
  `npm run build` (which runs `tsc -b`, so type errors fail CI before they reach Render).
- The `deploy` job only runs for a **push to `main`** (`github.event_name == 'push'`), never on PRs
  (shows as skipped). It runs `curl --fail --silent --show-error "$RENDER_DEPLOY_HOOK_URL"`
  (`--fail` so a bad hook URL or Render error fails the job; plain `curl` exits 0 on a 404), with
  `concurrency: render-deploy` so two deploys don't overlap.

## Current API

| Method | Path | Notes |
|---|---|---|
| GET | `/api/health` | Health check, returns `ok` (was `GET /`; `/` now serves the React app in production) |
| GET | `/api/users` | All users (public fields). Dev helper; protect or remove once auth is used |
| GET | `/api/users/:id` | 400 if not a UUID, 404 if no user |
| POST | `/api/users` | Signup `{ username, password }` → 201 public user |
| POST | `/api/login` | `{ username, password }` → `{ token, id, username }` |
| GET | `/api/boards` | **Auth.** The logged-in user's boards (`ORDER BY created_at, id`); `[]` if none |
| GET | `/api/boards/:id` | **Auth.** Any logged-in user. 400 if not a UUID, 404 if no board |
| POST | `/api/boards` | **Auth.** `{ title? }` → 201 board owned by the token's user; no title → "Untitled board"; blank/over 100 chars/non-string title or no JSON body → 400 (send at least `{}`); a body `ownerId` is ignored |
| any | other `/api/*` | 404 `{ error: { message: "Unknown endpoint" } }` |
| GET | any other path | Production only (when `server/dist` exists): the React app's `index.html` |

"Auth" = `requireAuth`: 401 "Token missing" without `Authorization: Bearer <token>`, 401 "Invalid
or expired token" for a bad one.

## Roadmap (simplest live-whiteboard MVP, no teacher/student roles yet)

Goal: a user creates a whiteboard, shares its link (the board's UUID), and everyone on the board
sees strokes appear live. HTTP loads existing state; Socket.IO carries live changes.

1. **Boards over HTTP** (in progress): `boards` table done. Done: `GET /api/boards` (own boards),
   `GET /api/boards/:id` and `POST /api/boards` (`requireAuth` → `validateBody(NewBoardSchema)`,
   owner from `res.locals.user.id`, title defaults to "Untitled board", 201), with tests.
   Later: `DELETE /api/boards/:id`.
2. **Strokes over HTTP**: `strokes` table (`board_id` → boards ON DELETE CASCADE, `points` jsonb,
   `color`, `width`, `created_by` nullable, `created_at`, index on `board_id`).
   `GET /api/boards/:id` returns the board with its strokes; temporary
   `POST /api/boards/:id/strokes` to get saving working before sockets.
3. **Socket.IO**: attach to the HTTP server in `index.ts`; `board:join` (rooms),
   `stroke:create` → save via the same service → broadcast `stroke:created`. Tests with
   `socket.io-client`.
4. **Frontend** in `client/`: React + Vite + TS, React Router (Data mode), axios, react-konva,
   socket.io-client. Done: tooling, layout + nav bar, login form with error messages, user saved
   to `localStorage`, redirect to `/dashboard`, the board list (`/dashboard/boards`) and the
   single board page (`/dashboard/boards/:id`) with TanStack Query, with tests; a local-only
   react-konva whiteboard on the board page (pen, eraser, undo, colour wheel); Tailwind v4 with
   the Stitch design on the header, footer, home page and login page. Next: a "Create board" button
   (`boardsService.createBoard`, then invalidate `['boards']`); save strokes (step 2), load them
   on the board page and save each stroke on mouse up; style the dashboard and board pages.
   Postponed: logged-in nav bar and Logout.
5. **Polish**: live stroke previews, undo own stroke, clear board, presence, colors/widths.
6. **Later**: auth on boards, teacher/student roles (per-board membership), classrooms.

**Design rules for auth:**
- Owner/author columns stay nullable (`owner_id`, `created_by`) so rows survive a deleted user.
- Services take the acting user's id as a parameter (`createBoard(data, userId)`); routes with
  `requireAuth` pass `res.locals.user.id`. The id is never part of the request body schema.

Not planned for the MVP: Redis, CRDTs/Yjs, a separate WebSocket server, an ORM, microservices.
