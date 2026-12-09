import { randomUUID } from "node:crypto";

import { CardNotFoundError, InvalidMoveError, ValidationError } from "./errors.js";
import type {
  BoardSnapshot,
  BoardStats,
  Card,
  CardFilter,
  CardInput,
  CardPatch,
  Column,
  Priority,
} from "./types.js";
import { COLUMNS } from "./types.js";

/** Longest card title, in characters. */
export const MAX_TITLE_LENGTH = 120;

/** Most cards a column holds at once; `todo` has no limit. */
export const WIP_LIMITS: Readonly<Record<Column, number>> = { todo: Infinity, doing: 3, done: Infinity };

const PRIORITIES: readonly Priority[] = ["low", "normal", "high", "urgent"];

function title(raw: unknown): string {
  if (typeof raw !== "string" || raw.trim() === "") {
    throw new ValidationError("title", "must be a non-empty string");
  }
  const value = raw.trim().replace(/\s+/g, " ");
  if (value.length > MAX_TITLE_LENGTH) {
    throw new ValidationError("title", `must be at most ${MAX_TITLE_LENGTH} characters`);
  }
  return value;
}

function priority(raw: unknown): Priority {
  if (raw === undefined) return "normal";
  if (!PRIORITIES.includes(raw as Priority)) {
    throw new ValidationError("priority", `must be one of ${PRIORITIES.join(", ")}`);
  }
  return raw as Priority;
}

function tags(raw: unknown): string[] {
  if (raw === undefined) return [];
  if (!Array.isArray(raw) || raw.some((t) => typeof t !== "string" || t.trim() === "")) {
    throw new ValidationError("tags", "must be a list of non-empty strings");
  }
  return [...new Set(raw.map((t: string) => t.trim().toLowerCase()))];
}

/** Checks that a value is one of the board's columns. */
export function parseColumn(raw: unknown): Column {
  if (!COLUMNS.includes(raw as Column)) {
    throw new ValidationError("column", `must be one of ${COLUMNS.join(", ")}`);
  }
  return raw as Column;
}

/** The cards in their columns, with the rules for adding, changing and moving them. */
export class Board {
  private cards = new Map<string, Card>();

  constructor(
    private readonly now: () => Date = () => new Date(),
    private readonly limits: Readonly<Record<Column, number>> = WIP_LIMITS,
  ) {}

  /** Adds a card to `todo`. */
  addCard(input: CardInput): Card {
    const at = this.now().toISOString();
    const card: Card = {
      id: randomUUID().slice(0, 8),
      title: title(input.title),
      column: "todo",
      priority: priority(input.priority),
      tags: tags(input.tags),
      createdAt: at,
      movedAt: at,
    };
    this.cards.set(card.id, card);
    return card;
  }

  getCard(id: string): Card {
    const card = this.cards.get(id);
    if (!card) throw new CardNotFoundError(id);
    return card;
  }

  /** The cards that match the filter, in board order, then high priority first, then oldest. */
  listCards(filter: CardFilter = {}): Card[] {
    const rank: Record<Priority, number> = { urgent: 0, high: 1, normal: 2, low: 3 };
    return [...this.cards.values()]
      .filter((c) => !filter.column || c.column === filter.column)
      .filter((c) => !filter.priority || c.priority === filter.priority)
      .filter((c) => !filter.tag || c.tags.includes(filter.tag.toLowerCase()))
      .sort(
        (a, b) =>
          COLUMNS.indexOf(a.column) - COLUMNS.indexOf(b.column) ||
          rank[a.priority] - rank[b.priority] ||
          a.createdAt.localeCompare(b.createdAt),
      );
  }

  updateCard(id: string, patch: CardPatch): Card {
    const card = this.getCard(id);
    const updated: Card = {
      ...card,
      title: patch.title === undefined ? card.title : title(patch.title),
      priority: patch.priority === undefined ? card.priority : priority(patch.priority),
      tags: patch.tags === undefined ? card.tags : tags(patch.tags),
    };
    this.cards.set(id, updated);
    return updated;
  }

  /** Moves a card to a column; a full column (see WIP_LIMITS) refuses it. */
  moveCard(id: string, to: Column): Card {
    const card = this.getCard(id);
    if (card.column === to) return card;
    const holding = [...this.cards.values()].filter((c) => c.column === to).length;
    if (holding >= this.limits[to]) {
      throw new InvalidMoveError(`column ${to} is full (at most ${this.limits[to]} cards)`);
    }
    const moved: Card = { ...card, column: to, movedAt: this.now().toISOString() };
    this.cards.set(id, moved);
    return moved;
  }

  removeCard(id: string): void {
    this.getCard(id);
    this.cards.delete(id);
  }

  stats(): BoardStats {
    const stats: BoardStats = { todo: 0, doing: 0, done: 0, total: 0 };
    for (const card of this.cards.values()) {
      stats[card.column] += 1;
      stats.total += 1;
    }
    return stats;
  }

  /** How many cards carry each tag, most used first; ties in name order. */
  tagCounts(): Array<{ tag: string; count: number }> {
    const counts = new Map<string, number>();
    for (const card of this.cards.values()) {
      for (const tag of card.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
    return [...counts]
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  }

  toSnapshot(): BoardSnapshot {
    return { version: 1, cards: this.listCards() };
  }

  /** A board from a saved snapshot; an unknown version is refused. */
  static fromSnapshot(snapshot: BoardSnapshot, now?: () => Date): Board {
    if (snapshot.version !== 1) {
      throw new ValidationError("version", `unknown board format ${String(snapshot.version)}`);
    }
    const board = new Board(now);
    for (const card of snapshot.cards) board.cards.set(card.id, card);
    return board;
  }
}
