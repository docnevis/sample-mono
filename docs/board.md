# Board rules

The board's columns, card priorities and limits, shared by the CLI and the server.

## Cards and columns

A board has three columns, in order: `todo`, `doing` and `done`. Each card holds:

- an `id`, the first 8 characters of a random UUID
- a `title`
- the `column` it sits in
- a `priority`: `low`, `normal`, `high` or `urgent`
- a list of `tags`
- a `createdAt` timestamp
- a `movedAt` timestamp, which records when the card last changed column

`addCard` always puts a new card in `todo`. To change a card's column, use `moveCard`. You can move a card from any column to any other, so a card can also go back from `done` to `doing`. If you move a card to the column it is already in, nothing changes. Any other move sets a new `movedAt`. `updateCard` changes only the title, priority and tags. It never changes the column, and fields you leave out keep their current values.

Cards are validated both when they are added and when they are updated:

- **Title**: must be a non-empty string. Leading and trailing whitespace is removed, and each run of whitespace inside the title becomes a single space. After that, the title can be at most `MAX_TITLE_LENGTH` (120) characters.
- **Priority**: must be `low`, `normal`, `high` or `urgent`. If you leave it out, it is `normal`.
- **Tags**: must be a list of non-empty strings. If you leave it out, the list is empty. Each tag is trimmed and converted to lower case, and duplicates are removed.
- **Column**: `parseColumn` accepts only the names of the three columns.

If a value fails these checks, a `ValidationError` is raised. The error names the field that failed: `title`, `priority`, `tags` or `column`.

`WIP_LIMITS` sets how many cards each column can hold. `doing` holds at most 3 cards, and `todo` and `done` have no limit. If the target column of a move is already full, `moveCard` raises an `InvalidMoveError` (for example `column doing is full (at most 3 cards)`) and the card stays where it was. The limits apply only to moves, because new cards always go to `todo`, which has no limit. The `Board` constructor can take other limits instead of `WIP_LIMITS`.

`listCards` returns cards in column order. Within a column, cards with higher priority come first, and cards with the same priority are listed oldest first.

## Allowed values

<!-- docnevis:begin id=board-board-value -->
| Value | Kind |
| --- | --- |
| `doing` | column |
| `done` | column |
| `high` | priority |
| `low` | priority |
| `normal` | priority |
| `todo` | column |
| `urgent` | priority |
<!-- docnevis:end -->

## Limits

<!-- docnevis:begin id=board-board-limit -->
| Limit | Value | Description |
| --- | --- | --- |
| `MAX_BODY` | 32kb | Largest request body the API reads, set to 32kb. |
| `MAX_TITLE_LENGTH` | 120 | Restricts the length of a card title to at most 120 characters. |
| `WIP_LIMITS` | todo: Infinity, doing: 3, done: Infinity | Caps how many cards each column can hold at once; todo and done have no limit, while doing allows at most 3 cards. |
<!-- docnevis:end -->
