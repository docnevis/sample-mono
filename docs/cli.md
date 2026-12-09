# Command line tool

How to use the pinboard command line tool: its commands, options and exit codes.

## Overview

`pinboard` manages the cards on a board from the command line. Every invocation has the form:

```
pinboard <command> [arguments] [options]
```

The commands are `add`, `list`, `show`, `move`, `done`, `rm`, `tags` and `stats`. Running `pinboard` with no command, or with `-h`/`--help`, prints the help text with every command's usage and summary.

**Board file.** By default the tool uses the file named in the `PINBOARD_FILE` environment variable. If that is not set, it uses `pinboard.json`. To pick a different file, pass `-f`/`--file <path>`. The board is loaded before the command runs.

**Saving.** If a command changes the board (`add`, `move`, `done` and `rm`), the board is written back to the file before anything is printed. `list`, `show`, `stats` and `tags` only read the board and never save it.

**Output.** Each card prints on one line with its id, column, priority and title, then its tags in brackets if it has any. With `--json`, each card prints as a JSON object and `stats` prints one JSON object.

**Exit codes.**

- `0`: the command ran, or help was requested with `--help`.
- `1`: bad usage, meaning an unknown command, an unknown or malformed option, or no command at all.
- `2`: the board refused the request. For example, the card id doesn't exist or an argument isn't valid. The reason is printed to standard error, prefixed with `pinboard:`.

## Examples

Add a card to `todo` with a high priority and a tag. A title of several words can be given without quotes, because the extra arguments are joined with spaces. With `--json`, the new card prints as JSON, including the `id` it was given:

```
pinboard add Write docs -p high -t docs --json
```

Move the card to `doing`, using the id from the previous output:

```
pinboard move <id> doing
```

List the cards in the `doing` column. Each line shows the id, column, priority, title and tags:

```
pinboard list -c doing
<id> doing high Write docs [docs]
```

Count the cards in each column as JSON:

```
pinboard stats --json
{"todo":0,"doing":1,"done":0,"total":1}
```

Finish the card, then remove it:

```
pinboard done <id>
pinboard rm <id>
```

If you give an id that doesn't exist, the board refuses the request. The command exits with code `2` and prints an error such as `no card with id nope`.

```
pinboard move nope done
```

## Commands

<!-- docnevis:begin id=cli-cli-command -->
| Command | Usage | Summary |
| --- | --- | --- |
| `add` | add <title> [-p priority] [-t tag]... | Add a card to todo. |
| `done` | done <id> | Move a card to done. |
| `list` | list [-c column] [-p priority] [-t tag] | List cards, in board order. |
| `move` | move <id> <column> | Move a card to another column. |
| `rm` | rm <id> | Remove a card. |
| `show` | show <id> | Print one card. |
| `stats` | stats | Count the cards in each column. |
| `tags` | tags | List the tags in use, with how many cards carry each. |
<!-- docnevis:end -->

## Options

<!-- docnevis:begin id=cli-cli-option -->
| Option | Short | Value | Description |
| --- | --- | --- | --- |
| `--column` | -c | column (string) | Selects the column to filter by: todo, doing or done (list). |
| `--file` | -f | path (string) | Sets the board file to use instead of PINBOARD_FILE or pinboard.json. |
| `--help` | -h | - | Prints the help text. |
| `--json` | none | - | Prints JSON instead of text. |
| `--priority` | -p | <p> | Sets the priority: low, normal, high or urgent. |
| `--tag` | -t | tag (string, repeatable) | Adds a tag; repeat it to add several (add, list). |
<!-- docnevis:end -->
