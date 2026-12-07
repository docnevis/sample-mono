# AGENTS.md

Guidance for AI coding agents working in this repository. Sections between `docnevis`
markers are generated from the code by DocNevis and updated when the code changes; edit
the text outside them freely.

## Overview

<!-- docnevis:begin id=agents-overview source=b2611091f5ed4d64 -->
pinboard is a small kanban board written in TypeScript. It is one npm workspace with three packages: `packages/core` (the core library), `packages/cli` (a command line tool with commands such as `add`, `list`, `move`, `done`, `rm` and `stats`) and `packages/server` (an Express HTTP server with routes such as `GET /cards`, `POST /cards` and `POST /cards/:id/move`). Boards have the columns `todo`, `doing` and `done`, and cards have the priorities `low`, `normal`, `high` and `urgent`. Configuration comes from the environment variables `PINBOARD_FILE`, `PINBOARD_PORT`, `PINBOARD_HOST` and `PINBOARD_LOG`. The project needs Node.js >=22.
<!-- docnevis:end -->

## Commands

<!-- docnevis:begin id=agents-commands source=b2611091f5ed4d64 -->
- `npm install`: Install dependencies
- `npm run build`: Build all workspaces
- `npm test`: Run tests in all workspaces
- `npm run typecheck`: Type-check (tsc -b)
- `npm run serve`: Start the HTTP server
<!-- docnevis:end -->

## Layout

<!-- docnevis:begin id=agents-layout -->
- `./` (5 files, top level): Root npm workspace for "pinboard", a small kanban board made of three packages: @pinboard/core, @pinboard/cli, and @pinboard/server. ([card](ai-docs/cards/root.md))
- `.github/` (2 files): Defines the GitHub Actions workflow that runs docnevis on this repository, plus a Dependabot config that opens weekly pull requests for newer Action releases... ([card](ai-docs/cards/github.md))
- `packages/cli/` (5 files): The `pinboard` command-line interface (package `@pinboard/cli`). ([card](ai-docs/cards/packages-cli.md))
- `packages/core/` (8 files): The board model for Pinboard: cards in three columns (todo, doing, done), with validation, work-in-progress (WIP) limits on moves, and saving to and loading... ([card](ai-docs/cards/packages-core.md))
- `packages/server/` (6 files): HTTP JSON API (Express 5) that serves one board from @pinboard/core. ([card](ai-docs/cards/packages-server.md))
<!-- docnevis:end -->

## What the code defines

<!-- docnevis:begin id=agents-facts -->
- **api_route** (9): Each HTTP route registered on the Express app (app.get/post/patch/delete calls), with its method and path. Documented in `docs/http-api.md`.
  `DELETE /cards/:id`, `GET /cards`, `GET /cards/:id`, `GET /health`, `GET /stats`, `GET /tags`, `PATCH /cards/:id`, `POST /cards`, `POST /cards/:id/move`
- **cli_command** (8): Each command in the COMMANDS table of the pinboard CLI, with its usage string and summary. Documented in `docs/cli.md`.
  `add`, `done`, `list`, `move`, `rm`, `show`, `stats`, `tags`
- **cli_option** (6): Each command line option the pinboard CLI parses (long and short forms, such as --json, -f, -p, -t, -c), with whether it takes a value; leave out undocumented or internal options. Documented in `docs/cli.md`.
  `--column`, `--file`, `--help`, `--json`, `--priority`, `--tag`
- **env_var** (4): Each environment variable read from process.env (such as PINBOARD_FILE, PINBOARD_PORT, PINBOARD_HOST), with its default and the package that reads it. Documented in `docs/http-api.md`, `docs/configuration.md`.
  `PINBOARD_FILE`, `PINBOARD_HOST`, `PINBOARD_LOG`, `PINBOARD_PORT`
- **board_limit** (3): Each exported limit constant that users run into, such as the longest card title, the per-column card limits and the largest request body, with its value. Documented in `docs/board.md`.
  `MAX_BODY`, `MAX_TITLE_LENGTH`, `WIP_LIMITS`
- **board_value** (7): Each allowed value of the board's enumerated types: the columns (Column, COLUMNS) and the card priorities (Priority). Documented in `docs/cli.md`, `docs/http-api.md`, `docs/board.md`.
  `doing`, `done`, `high`, `low`, `normal`, `todo`, `urgent`
- **api_error** (3): Each error class extending PinboardError, with the HTTP status it maps to and when it is raised. Documented in `docs/http-api.md`.
  `CardNotFoundError`, `InvalidMoveError`, `ValidationError`
- **npm_script** (17): Each script in the scripts block of the root package.json and of each workspace package's package.json, with the command it runs. Documented in `docs/contributing.md`.
  `build (@pinboard/cli)`, `build (@pinboard/core)`, `build (@pinboard/server)`, `build (pinboard)`, `dev (@pinboard/cli)`, `dev (@pinboard/server)`, `lint (@pinboard/cli)`, `serve (pinboard)`, `start (@pinboard/server)`, `test (@pinboard/cli)`, `test (@pinboard/core)`, `test (@pinboard/server)`, `test (pinboard)`, `typecheck (@pinboard/cli)`, `typecheck (@pinboard/core)`, `typecheck (@pinboard/server)`, `typecheck (pinboard)`
<!-- docnevis:end -->

## Documentation

<!-- docnevis:begin id=agents-docs -->
- [Board rules](docs/board.md)
- [Command line tool](docs/cli.md)
- [Configuration](docs/configuration.md)
- [Contributing](docs/contributing.md)
- [HTTP API](docs/http-api.md)
<!-- docnevis:end -->

## Working with the docs

<!-- docnevis:begin id=agents-rules -->
- Sections between `docnevis:begin` and `docnevis:end` markers, in these docs and in
  this file, are generated. Change the code or `.docnevis.yml`, not the generated text.
- After changing code, run `docnevis check` to see which docs it made outdated, and
  `docnevis run --mode write` to update them.
- `.docnevis/decisions.json` records parts of the docs reviewed as "no change needed".
<!-- docnevis:end -->
