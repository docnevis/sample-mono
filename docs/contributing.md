# Contributing

Layout of the npm workspace, how to build, type-check and test, and the npm scripts.

## Project layout

The repository is an npm workspace named `pinboard` with three packages under `packages/`:

- **`packages/core`** (`@pinboard/core`): the board model, covering cards, columns, moves and storage. Its entry point, `src/index.ts`, exports `Board`, `MAX_TITLE_LENGTH`, `WIP_LIMITS`, `parseColumn`, the storage helpers (`boardFile`, `DEFAULT_BOARD_FILE`, `loadBoard`, `saveBoard`), and everything from its errors and types modules.
- **`packages/cli`** (`@pinboard/cli`): the `pinboard` command for adding, listing and moving cards from a terminal. Its `bin` entry points to `dist/main.js`.
- **`packages/server`** (`@pinboard/server`): the board as a JSON HTTP API, built on `express`.

Both `@pinboard/cli` and `@pinboard/server` depend on `@pinboard/core`. The core package's `exports` map has a `development` condition that resolves to `./src/index.ts`. By default, the import resolves to the compiled `./dist/index.js`. As a result, anything run with `--conditions=development` uses the TypeScript source of core directly, so you don't have to build it first.

The root `tsconfig.json` lists no files of its own. It holds project references to `packages/core`, `packages/cli` and `packages/server`, so `tsc -b` at the root builds all three.

All packages are ES modules (`"type": "module"`). You need Node 22 or newer (`"engines": { "node": ">=22" }`).

## Building and testing

Run `npm install` at the repository root. This installs the dependencies for all workspace packages, along with the shared dev tools: `typescript`, `tsx`, `@types/node` and `@types/express`.

From the root:

- `npm run build` runs each package's `build` script (`tsc -b`), which compiles to `dist/`.
- `npm run typecheck` runs `tsc -b` across the project references. Inside a single package, `npm run typecheck` runs `tsc -b --noEmit`.
- `npm test` runs each package's `test` script.
- `npm run serve` starts the built server (`node dist/main.js` in `@pinboard/server`).

To work on a single package, add `-w`. For example, `npm test -w @pinboard/core` or `npm run dev -w @pinboard/cli`. The `dev` scripts in the cli and server packages run `src/main.ts` directly through `tsx`, so no build is needed.

Each package keeps its tests in `test/*.test.ts`. The tests use Node's built-in test runner (`node:test` with `node:assert/strict`) and are loaded through `tsx` with `--conditions=development`, so they run against TypeScript source without a build step. For example, `packages/core/test/board.test.ts` imports from `../src/index.js`. It covers:

- card defaults and validation errors
- work-in-progress limits that refuse a move
- list ordering and stats
- saving a board to a file and loading it back
- the `PINBOARD_FILE` environment variable

It passes a fixed clock to `Board` so that results don't depend on the current time.

## npm scripts

<!-- docnevis:begin id=contributing-npm-script -->
| Script | Command |
| --- | --- |
| `build (@pinboard/cli)` | tsc -b |
| `build (@pinboard/core)` | tsc -b |
| `build (@pinboard/server)` | tsc -b |
| `build (pinboard)` | npm run build --workspaces |
| `dev (@pinboard/cli)` | node --conditions=development --import tsx src/main.ts |
| `dev (@pinboard/server)` | node --conditions=development --import tsx src/main.ts |
| `lint (@pinboard/cli)` | tsc -b --noEmit --force |
| `serve (pinboard)` | npm run start -w @pinboard/server |
| `start (@pinboard/server)` | node dist/main.js |
| `test (@pinboard/cli)` | node --conditions=development --import tsx --test test/*.test.ts |
| `test (@pinboard/core)` | node --conditions=development --import tsx --test test/*.test.ts |
| `test (@pinboard/server)` | node --conditions=development --import tsx --test test/*.test.ts |
| `test (pinboard)` | npm test --workspaces |
| `typecheck (@pinboard/cli)` | tsc -b --noEmit |
| `typecheck (@pinboard/core)` | tsc -b --noEmit |
| `typecheck (@pinboard/server)` | tsc -b --noEmit |
| `typecheck (pinboard)` | tsc -b |
<!-- docnevis:end -->
