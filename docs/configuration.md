# Configuration

Environment variables for the board file and the server, and how the board is stored.

## Board file

The board is kept in a single JSON file. Its path comes from the `PINBOARD_FILE` environment variable, with surrounding whitespace removed. If the variable is unset or empty, the board is kept in `pinboard.json` (`DEFAULT_BOARD_FILE`). Because that is a relative path, it points to the current working directory. The server uses the same rule: `loadConfig` calls `boardFile` to fill in the `file` setting.

If the board file doesn't exist yet, `loadBoard` returns an empty board, so you don't have to create the file first. Any other read error is still raised, and so is content that isn't valid JSON.

`saveBoard` writes the board as indented JSON, ending with a newline. It doesn't write straight to the board file. It first writes to a temporary file in the same location, named `<path>.<pid>.tmp`, then renames that file over the board file. This means the board file is replaced in a single step rather than overwritten in place.

## Environment variables

<!-- docnevis:begin id=configuration-env-var -->
| Variable | Default | Used by | Description |
| --- | --- | --- | --- |
| `PINBOARD_FILE` | pinboard.json | core | Sets the path of the file where the board is stored; the trimmed value is used, and pinboard.json in the working directory is used when it is not set. |
| `PINBOARD_HOST` | 127.0.0.1 | server | Host address the server binds to. |
| `PINBOARD_LOG` | false | server | Enables one log line per request when set to 1 or true. |
| `PINBOARD_PORT` | 4000 | server | Sets the port the server listens on; must be an integer from 1 to 65535. |
<!-- docnevis:end -->
