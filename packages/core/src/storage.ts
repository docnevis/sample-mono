import { readFile, rename, writeFile } from "node:fs/promises";

import { Board } from "./board.js";
import type { BoardSnapshot } from "./types.js";

/** The file a board is kept in when PINBOARD_FILE is not set. */
export const DEFAULT_BOARD_FILE = "pinboard.json";

/** The board file: PINBOARD_FILE, or pinboard.json in the working directory. */
export function boardFile(env: NodeJS.ProcessEnv = process.env): string {
  return env.PINBOARD_FILE?.trim() || DEFAULT_BOARD_FILE;
}

/** Loads a board; a missing file is an empty board. */
export async function loadBoard(path: string): Promise<Board> {
  let text: string;
  try {
    text = await readFile(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Board();
    throw error;
  }
  return Board.fromSnapshot(JSON.parse(text) as BoardSnapshot);
}

/** Saves a board: written to a temporary file, then renamed into place. */
export async function saveBoard(path: string, board: Board): Promise<void> {
  const temporary = `${path}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(board.toSnapshot(), null, 2) + "\n", "utf8");
  await rename(temporary, path);
}
