#!/usr/bin/env node
import { parseArgs } from "node:util";

import { PinboardError, boardFile, loadBoard, saveBoard } from "@pinboard/core";

import { COMMANDS } from "./commands.js";

const HELP = [
  "Usage: pinboard <command> [arguments] [options]",
  "",
  "Commands:",
  ...Object.values(COMMANDS).map((c) => `  ${c.usage.padEnd(42)} ${c.summary}`),
  "",
  "Options:",
  "  -f, --file <path>      board file (default: PINBOARD_FILE, else pinboard.json)",
  "  -c, --column <column>  todo, doing or done (list)",
  "  -p, --priority <p>     low, normal, high or urgent (add, list)",
  "  -t, --tag <tag>        a tag; repeat it to add several (add, list)",
  "      --json             print JSON instead of text",
  "  -h, --help             print this help",
].join("\n");

/** Runs one command line; returns the exit code (0 done, 1 bad usage, 2 the board refused). */
export async function main(argv: string[], out = console.log, err = console.error): Promise<number> {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        file: { type: "string", short: "f" },
        column: { type: "string", short: "c" },
        priority: { type: "string", short: "p" },
        tag: { type: "string", short: "t", multiple: true },
        json: { type: "boolean" },
        help: { type: "boolean", short: "h" },
      },
    });
  } catch (error) {
    err(`pinboard: ${(error as Error).message}`);
    return 1;
  }
  const [name, ...args] = parsed.positionals;
  if (parsed.values.help || name === undefined) {
    out(HELP);
    return name === undefined && !parsed.values.help ? 1 : 0;
  }
  const command = COMMANDS[name];
  if (command === undefined) {
    err(`pinboard: unknown command ${JSON.stringify(name)}; see pinboard --help`);
    return 1;
  }
  const file = parsed.values.file ?? boardFile();
  const board = await loadBoard(file);
  try {
    const outcome = command.run(board, args, {
      json: parsed.values.json ?? false,
      column: parsed.values.column,
      priority: parsed.values.priority,
      tag: parsed.values.tag ?? [],
    });
    if (outcome.changed) await saveBoard(file, board);
    for (const line of outcome.lines) out(line);
    return 0;
  } catch (error) {
    if (error instanceof PinboardError) {
      err(`pinboard: ${error.message}`);
      return 2;
    }
    throw error;
  }
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith("main.ts")) {
  process.exitCode = await main(process.argv.slice(2));
}
