---
module: packages/server/
files: 6
source: 51c3ccbbe6944dfb
generated_by: DocNevis (claude-haiku-5-5)
---

# packages/server/

## Purpose

HTTP JSON API (Express 5) that serves one board from @pinboard/core. It exposes card CRUD and move routes, a stats route, and a health route, and saves the board after every mutation.

## Key files

- `packages/server/src/app.ts`: Builds the Express app with createApp(board, save): routes, JSON body parsing with MAX_BODY, 404 handler, and error handler mapping PinboardError to its status.
- `packages/server/src/main.ts`: Entry point. Loads config, loads the board file, starts listening, and closes on SIGINT/SIGTERM.
- `packages/server/src/config.ts`: loadConfig() reads PINBOARD_PORT, PINBOARD_HOST PINBOARD_LOG and (via core's boardFile) PINBOARD_FILE, with defaults 4000 and 127.0.0.1.
- `packages/server/test/app.test.ts`: Integration tests run against an in-memory Board on an ephemeral port, plus a loadConfig test.
- `packages/server/package.json`: Scripts (dev, build, start, test, typecheck) and dependencies on @pinboard/core and express 5.3.0.
- `packages/server/tsconfig.json`: Compiles src to dist; references ../core.

## Public surface

- createApp(board: Board, save?: Saver): express.Express (exported from src/app.ts)
- type Saver = (board: Board) => Promise<void>
- MAX_BODY = "32kb"
- loadConfig(env?): ServerConfig; ServerConfig {port, host, file}
- DEFAULT_PORT = 4000, DEFAULT_HOST = "127.0.0.1"
- HTTP: GET /health, GET /cards?column&tag, POST /cards (201 + Location), GET /cards/:id, PATCH /cards/:id, POST /cards/:id/move {column}, DELETE /cards/:id (204), GET /tags, GET /stats
- Env vars: PINBOARD_PORT, PINBOARD_HOST, PINBOARD_FILE, PINBOARD_LOG
- npm scripts: dev, build, start (runs dist/main.js), test, typecheck

## How it works

main.ts calls loadConfig(), awaits loadBoard(file) from @pinboard/core, then calls createApp with a saver that writes the board with saveBoard. Each mutating route (POST, PATCH, move, DELETE) calls the board method, then awaits save(board), then responds. Validation and not-found errors are thrown as PinboardError subclasses from core and turned into JSON responses by the final error middleware: {error, field?} with the error's status. Any other error is logged and returned as 500 "internal error". Request bodies are parsed by express.json with the MAX_BODY limit, and a missing body is treated as {}.

## Watch out for

- Every mutating route must call `await save(board)` after the change. The test counts saves (expects 3 for add/move/delete), so a new mutating route also changes that count.
- Errors must be thrown as PinboardError (or subclasses) to get the right status. Anything else becomes a 500 and is logged to console.error.
- Validation for the move route happens in app.ts: a missing column throws ValidationError, and parseColumn checks the value. GET /cards?column= uses the same parseColumn and returns 422 for an invalid column.
- Route order matters. The 404 catch-all and error handler are registered after all routes and must stay last.
- MAX_BODY applies only to JSON bodies. Changing it affects every route that reads req.body.
- loadConfig validates PINBOARD_PORT (integer 1–65535, otherwise ValidationError) but does not validate PINBOARD_HOST. The file path default comes from core's boardFile, and the test expects "pinboard.json" when env is empty.
- main.ts uses top-level await, so it needs ESM ("type": "module"). The dev script uses --conditions=development so that core resolves to source. The build depends on tsc -b with the ../core reference.
- Shutdown calls server.close() with no timeout, so open keep-alive connections can delay exit.
- The test suite imports the app directly and does not go through main.ts, so it does not check the real save path or the config defaults in the running server.
