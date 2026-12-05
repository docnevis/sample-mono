---
module: packages/core/
files: 8
source: 20bce69ea9186062
generated_by: DocNevis (claude-haiku-5-5)
---

# packages/core/

## Purpose

The board model for Pinboard: cards in three columns (todo, doing, done), with validation, work-in-progress (WIP) limits on moves, and saving to and loading from a JSON file. Other packages use it for the board's rules and data types.

## Key files

- `packages/core/src/board.ts`: The Board class with all rules: addCard, updateCard, moveCard, listCards, removeCard, stats, toSnapshot and fromSnapshot. Also the input checks (title, priority, tags, parseColumn) and the MAX_TITLE_LENGTH and WIP_LIMITS constants.
- `packages/core/src/types.ts`: Data types (Card, CardInput, CardPatch, CardFilter, BoardStats, BoardSnapshot, Column, Priority) and the COLUMNS list.
- `packages/core/src/errors.ts`: PinboardError base class with an HTTP status, plus CardNotFoundError (404), ValidationError (422) and InvalidMoveError (409).
- `packages/core/src/storage.ts`: boardFile (reads PINBOARD_FILE), loadBoard and saveBoard for the JSON file.
- `packages/core/src/index.ts`: The package's public exports. Everything consumers use is re-exported from here.
- `packages/core/package.json`: Package metadata. The development export condition points to src/index.ts; the default points to dist. Scripts: build, test, typecheck.
- `packages/core/test/board.test.ts`: Node test runner tests for validation, WIP limits, ordering, file round-trip and PINBOARD_FILE.

## Public surface

- Board class: addCard, getCard, listCards, updateCard, moveCard, removeCard, stats, toSnapshot, static fromSnapshot
- parseColumn(raw), MAX_TITLE_LENGTH (120), WIP_LIMITS (doing: 3, others Infinity)
- boardFile(env), DEFAULT_BOARD_FILE ('pinboard.json'), loadBoard(path), saveBoard(path, board)
- PinboardError, CardNotFoundError, ValidationError, InvalidMoveError (each with a status field)
- Types: Column, COLUMNS, Priority, Card, CardInput, CardPatch, CardFilter, BoardStats, BoardSnapshot
- Env var: PINBOARD_FILE

## How it works

Board keeps cards in a Map keyed by id. addCard validates the title (trimmed, whitespace collapsed, at most 120 characters), the priority (defaults to normal, must be low, normal, high or urgent) and the tags (lower-cased and de-duplicated), then places the card in todo. moveCard returns early if the card is already in the target column; otherwise it counts the cards in the target column and throws InvalidMoveError if the count has reached this.limits[column]. listCards filters by column, priority and tag, then sorts by column order, then priority (urgent first, then high, normal, low), then createdAt. loadBoard returns an empty Board when the file is missing (ENOENT); saveBoard writes a `.pid.tmp` file and renames it into place. fromSnapshot refuses any version other than 1.

## Watch out for

- Card ids are `randomUUID().slice(0, 8)`, so they are 8 characters, not full UUIDs.
- WIP limits apply only to doing (3). todo and done are Infinity. Limits can be injected through the Board constructor, but fromSnapshot and loadBoard always use the defaults.
- fromSnapshot does not validate the cards it loads. Corrupt saved data is accepted as-is.
- loadBoard lets JSON parse failures and non-ENOENT read errors propagate as plain errors, not PinboardError. The HTTP mapping only covers PinboardError subclasses.
- updateCard validates only the fields that are present in the patch (undefined means keep the existing value).
- Changing the Column or Priority types means updating COLUMNS, WIP_LIMITS, the BoardStats keys, the PRIORITIES and rank tables, and parseColumn together.
- Changing the snapshot format requires bumping version and handling old versions in fromSnapshot, because it currently refuses anything except 1.
- Tests import ../src directly. Consumers resolve dist unless the development condition is set.
