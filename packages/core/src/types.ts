/** The columns of the board, left to right. */
export type Column = "todo" | "doing" | "done";

/** Every column, in board order. */
export const COLUMNS: readonly Column[] = ["todo", "doing", "done"];

/** How urgent a card is. */
export type Priority = "low" | "normal" | "high" | "urgent";

/** One task on the board. */
export interface Card {
  id: string;
  title: string;
  column: Column;
  priority: Priority;
  /** Free-form labels, lower case, without duplicates. */
  tags: string[];
  createdAt: string;
  /** When the card last changed column. */
  movedAt: string;
}

/** What a client sends to add a card. */
export interface CardInput {
  title: string;
  priority?: Priority;
  tags?: string[];
}

/** What a client sends to change a card: its title, priority or tags. */
export type CardPatch = Partial<CardInput>;

/** Filters for listing cards. */
export interface CardFilter {
  column?: Column;
  priority?: Priority;
  tag?: string;
}

/** How many cards each column holds. */
export interface BoardStats {
  todo: number;
  doing: number;
  done: number;
  total: number;
}

/** The board as it is saved: format version and cards. */
export interface BoardSnapshot {
  version: 1;
  cards: Card[];
}
