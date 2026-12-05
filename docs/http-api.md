# HTTP API

The routes of the pinboard HTTP server, request and response shapes, and the errors it returns.

## Overview

The pinboard server is an Express app that serves one board as JSON. `createApp` takes a `Board` and a `Saver`. The entry point, `packages/server/src/main.ts`, does the following:

1. Reads its settings with `loadConfig`. By default these are port `4000`, host `127.0.0.1` and file `pinboard.json`. You can change them with environment variables such as `PINBOARD_PORT` and `PINBOARD_FILE`.
2. Loads the board from the file with `loadBoard`.
3. Starts listening and logs the address it is serving on.

The server shuts down cleanly on `SIGINT` or `SIGTERM`.

Every route that changes the board calls the saver before it responds. These are `POST /cards`, `PATCH /cards/:id`, `POST /cards/:id/move` and `DELETE /cards/:id`. In `main.ts` the saver writes the board back to the file with `saveBoard`. Routes that only read the board do not save it.

Request bodies are parsed as JSON, up to `MAX_BODY` (`32kb`).

### Errors

Errors come back as JSON with an `error` message:

- **Board errors:** each error the board raises is a `PinboardError` and carries its own HTTP `status`. The server sends that status:
 - `CardNotFoundError` → 404
 - `InvalidMoveError` → 409
 - `ValidationError` → 422. For this error the body also has a `field` property that names the field that failed.
- **Unknown routes:** 404 with `{"error": "no such route"}`.
- **Any other error:** the server logs it and returns 500 with `{"error": "internal error"}`.

## Example requests

**Create a card.** The body is a `CardInput`: a `title`, plus optional `priority` (`low`, `normal`, `high` or `urgent`) and `tags`.

```http
POST /cards
Content-Type: application/json

{"title": "Ship it", "tags": ["release"]}
```

The server responds `201 Created`. The `Location` header is set to `/cards/<id>`, and the body is the new `Card`, with these fields: `id`, `title`, `column`, `priority`, `tags`, `createdAt` and `movedAt`.

**Move the card.** Send the target column, which is one of `todo`, `doing` or `done`:

```http
POST /cards/<id>/move
Content-Type: application/json

{"column": "doing"}
```

The response is the updated card, with `"column": "doing"`. If you leave out `column`, the server returns a 422 error with `"field": "column"`.

**Read the stats.** `GET /stats` returns how many cards each column holds. After the move above, with one card on the board, it returns:

```json
{"todo": 0, "doing": 1, "done": 0, "total": 1}
```

**Validation error.** An empty title is rejected:

```http
POST /cards
Content-Type: application/json

{'title": "'}
```

The response is `422` with a body like `{"error": "title: …", "field": "title"}`. An unknown column in a filter fails in the same way: `GET /cards?column=later` returns 422.

**Delete the card.** `DELETE /cards/<id>` returns `204` with no body. After that, `GET /cards/<id>` returns 404.

## Routes

<!-- docnevis:begin id=http-api-api-route -->
| Method | Path | Description |
| --- | --- | --- |
| DELETE | /cards/:id | Removes the card with the given id, saves the board, and returns 204 with no body. |
| GET | /cards | Lists cards, optionally filtered by column and tag query parameters. |
| GET | /cards/:id | Returns the card with the given id. |
| GET | /health | Returns a status of ok to show the server is running. |
| GET | /stats | Returns statistics about the board. |
| GET | /tags | Returns the count of cards for each tag on the board. |
| PATCH | /cards/:id | Updates the card with the given id using the request body, saves the board, and returns the updated card. |
| POST | /cards | Adds a new card from the request body, saves the board, and returns it with 201 status and a location header. |
| POST | /cards/:id/move | Moves the card with the given id to the column in the request body, saves the board, and returns the card. |
<!-- docnevis:end -->

## Errors

<!-- docnevis:begin id=http-api-api-error -->
| Error | Status | When |
| --- | --- | --- |
| `CardNotFoundError` | 404 | Raised when no card has the given id, mapping to HTTP status 404. |
| `InvalidMoveError` | 409 | Raised when the board does not allow a move, such as moving a card into a full column, mapping to HTTP status 409. |
| `ValidationError` | 422 | Raised when a field of a request is not valid, mapping to HTTP status 422; the field name is recorded on the error. |
<!-- docnevis:end -->
