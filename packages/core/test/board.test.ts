import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { Board, InvalidMoveError, ValidationError, boardFile, loadBoard, saveBoard } from "../src/index.js";

const clock = () => new Date("2026-12-01T10:00:00Z");

test("cards start in todo with normal priority", () => {
  const card = new Board(clock).addCard({ title: "  Write   docs ", tags: ["Docs", "docs"] });
  assert.equal(card.column, "todo");
  assert.equal(card.priority, "normal");
  assert.equal(card.title, "Write docs");
  assert.deepEqual(card.tags, ["docs"]);
});

test("bad input names the field", () => {
  const board = new Board(clock);
  assert.throws(() => board.addCard({ title: "" }), ValidationError);
  assert.throws(() => board.addCard({ title: "x", priority: "critical" as never }), /priority/);
});

test("a full column refuses a move", () => {
  const board = new Board(clock, { todo: Infinity, doing: 1, done: Infinity });
  const a = board.addCard({ title: "a" });
  const b = board.addCard({ title: "b" });
  board.moveCard(a.id, "doing");
  assert.throws(() => board.moveCard(b.id, "doing"), InvalidMoveError);
});

test("list orders by column, then priority", () => {
  const board = new Board(clock);
  const low = board.addCard({ title: "low", priority: "low" });
  const high = board.addCard({ title: "high", priority: "high" });
  board.moveCard(low.id, "doing");
  assert.deepEqual(board.listCards().map((c) => c.title), ["high", "low"]);
  assert.deepEqual(board.stats(), { todo: 1, doing: 1, done: 0, total: 2 });
  assert.equal(board.listCards({ column: "todo" })[0]?.id, high.id);
});

test("urgent cards come first; tags are counted", () => {
  const board = new Board(clock);
  board.addCard({ title: "later", priority: "high", tags: ["a"] });
  board.addCard({ title: "now", priority: "urgent", tags: ["a", "b"] });
  assert.equal(board.listCards()[0]?.title, "now");
  assert.deepEqual(board.tagCounts(), [
    { tag: "a", count: 2 },
    { tag: "b", count: 1 },
  ]);
});

test("boards round-trip through a file", async () => {
  const path = join(await mkdtemp(join(tmpdir(), "pinboard-")), "board.json");
  const board = new Board(clock);
  board.addCard({ title: "saved", tags: ["x"] });
  await saveBoard(path, board);
  const loaded = await loadBoard(path);
  assert.equal(loaded.listCards()[0]?.title, "saved");
  assert.equal((await loadBoard(path + ".missing")).stats().total, 0);
});

test("the board file comes from PINBOARD_FILE", () => {
  assert.equal(boardFile({}), "pinboard.json");
  assert.equal(boardFile({ PINBOARD_FILE: " team.json " }), "team.json");
});
