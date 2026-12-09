---
module: packages/cli/
files: 5
source: 30cd7a24c076daf9
generated_by: DocNevis (claude-haiku-5-5)
---

# packages/cli/

## Purpose

The `pinboard` command-line interface (package `@pinboard/cli`). It parses argv, dispatches to one of eight board commands (add, list, show, move, done, rm, tags, stats), loads and saves the board file through `@pinboard/core`, and maps results to exit codes.

## Key files

- `packages/cli/src/main.ts`: Entry point. Defines the parseArgs option table, the HELP text, and exported main(argv, out, err) which loads the board, runs a command, saves if changed, and returns the exit code. Runs main when executed as a script.
- `packages/cli/src/commands.ts`: The COMMANDS table (usage, summary, run handler per command), plus the Outcome and Options types and the show() row formatter.
- `packages/cli/test/cli.test.ts`: End-to-end tests that call main() against a temp board file and check output and exit codes (0, 1, 2).
- `packages/cli/package.json`: Declares the pinboard bin (dist/main.js), the @pinboard/core dependency, and the build, test, typecheck and dev scripts.
- `packages/cli/tsconfig.json`: Compiles src to dist, references ../core, and includes only src.

## Public surface

- bin: pinboard -> dist/main.js
- main(argv, out?, err?): Promise<number> exported from src/main.ts
- COMMANDS, Outcome, Options exported from src/commands.ts
- Commands: add, list, show, move, done, rm, tags, stats
- Options: -f/--file, -c/--column, -p/--priority, -t/--tag (repeatable), --json, -h/--help
- Exit codes: 0 ok, 1 bad usage, 2 board refused (PinboardError)
- Core APIs used: Board (addCard, listCards, moveCard, removeCard, tagCounts, stats), Card, Column, ValidationError, parseColumn, PinboardError, boardFile, loadBoard, saveBoard

## How it works

main() parses argv with node:util parseArgs, takes the first positional as the command name and the rest as its arguments, and looks it up in COMMANDS. The board file is --file if given, otherwise boardFile() from core. The board is loaded, then the handler mutates it in place and returns an Outcome. If outcome.changed is true, saveBoard writes the file before the output lines are printed. A PinboardError thrown by a handler becomes stderr output and exit code 2. Any other error is rethrown. The test suite drives this same path by passing a temp -f file.

## Watch out for

- Adding a command requires a COMMANDS entry and, for new flags, a parseArgs option plus an Options field. The HELP string is hand-written for options and does not come from the command table.
- Handlers mutate the board before saveBoard runs. A thrown error skips the save, so a failed command leaves the file unchanged.
- `list` passes only `o.tag[0]` to listCards, so extra -t values are silently ignored.
- `add` and `list` cast `-p`/`--priority` to Card["priority"] without checking it here. Any validation depends on core.
- `show`, `done` and `rm` require exactly one argument (via one()). `move` requires an id and a column, and checks the column with parseColumn.
- No command plus no --help returns exit 1, while --help alone returns 0. An unknown command returns 1.
- The run-as-script check compares import.meta.url with `file://${process.argv[1]}` or endsWith("main.ts"). Changes to the entry path can break the CLI silently.
- @pinboard/core is pinned to exact version 0.1.0 and needs a built reference, since tsconfig references ../core. Tests and dev run through tsx with --conditions=development.
