import { type Board, type Card, type Column, ValidationError, parseColumn } from "@pinboard/core";

/** What a command prints, and whether it changed the board (then it is saved). */
export interface Outcome {
  lines: string[];
  changed: boolean;
}

/** The options every command understands, already parsed. */
export interface Options {
  json: boolean;
  column?: string;
  priority?: string;
  tag: string[];
}

type Handler = (board: Board, args: string[], options: Options) => Outcome;

function show(card: Card, json: boolean): string {
  if (json) return JSON.stringify(card);
  const tags = card.tags.length ? ` [${card.tags.join(", ")}]` : "";
  return `${card.id}  ${card.column.padEnd(5)}  ${card.priority.padEnd(6)}  ${card.title}${tags}`;
}

function one(args: string[], what: string): string {
  const [value] = args;
  if (value === undefined || args.length !== 1) {
    throw new ValidationError(what, `give exactly one ${what}`);
  }
  return value;
}

/** The commands, by name: `pinboard <command> [arguments] [options]`. */
export const COMMANDS: Record<string, { usage: string; summary: string; run: Handler }> = {
  add: {
    usage: "add <title> [-p priority] [-t tag]...",
    summary: "Add a card to todo.",
    run: (board, args, o) => {
      const card = board.addCard({
        title: args.join(" "),
        priority: o.priority as Card["priority"] | undefined,
        tags: o.tag,
      });
      return { lines: [show(card, o.json)], changed: true };
    },
  },
  list: {
    usage: "list [-c column] [-p priority] [-t tag]",
    summary: "List cards, in board order.",
    run: (board, _args, o) => {
      const cards = board.listCards({
        column: o.column === undefined ? undefined : parseColumn(o.column),
        priority: o.priority as Card["priority"] | undefined,
        tag: o.tag[0],
      });
      return { lines: cards.map((c) => show(c, o.json)), changed: false };
    },
  },
  show: {
    usage: "show <id>",
    summary: "Print one card.",
    run: (board, args, o) => ({ lines: [show(board.getCard(one(args, "id")), o.json)], changed: false }),
  },
  move: {
    usage: "move <id> <column>",
    summary: "Move a card to another column.",
    run: (board, args, o) => {
      const [id, to] = args;
      if (id === undefined || to === undefined) throw new ValidationError("move", "give an id and a column");
      return { lines: [show(board.moveCard(id, parseColumn(to) as Column), o.json)], changed: true };
    },
  },
  done: {
    usage: "done <id>",
    summary: "Move a card to done.",
    run: (board, args, o) => ({ lines: [show(board.moveCard(one(args, "id"), "done"), o.json)], changed: true }),
  },
  rm: {
    usage: "rm <id>",
    summary: "Remove a card.",
    run: (board, args) => {
      board.removeCard(one(args, "id"));
      return { lines: [], changed: true };
    },
  },
  tags: {
    usage: "tags",
    summary: "List the tags in use, with how many cards carry each.",
    run: (board, _args, o) => {
      const counts = board.tagCounts();
      const lines = o.json ? [JSON.stringify(counts)] : counts.map((c) => `${c.tag.padEnd(12)}  ${c.count}`);
      return { lines, changed: false };
    },
  },
  stats: {
    usage: "stats",
    summary: "Count the cards in each column.",
    run: (board, _args, o) => {
      const stats = board.stats();
      const lines = o.json
        ? [JSON.stringify(stats)]
        : (["todo", "doing", "done", "total"] as const).map((k) => `${k.padEnd(5)}  ${stats[k]}`);
      return { lines, changed: false };
    },
  },
};
