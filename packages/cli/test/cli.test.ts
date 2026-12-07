import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { main } from "../src/main.js";

async function run(file: string, ...argv: string[]): Promise<{ code: number; out: string[]; err: string[] }> {
  const out: string[] = [];
  const err: string[] = [];
  const code = await main([...argv, "-f", file], (l) => out.push(l), (l) => err.push(l));
  return { code, out, err };
}

test("add, list, move and stats", async () => {
  const file = join(await mkdtemp(join(tmpdir(), "pinboard-cli-")), "b.json");
  const added = await run(file, "add", "Write", "docs", "-p", "high", "-t", "docs", "--json");
  assert.equal(added.code, 0);
  const card = JSON.parse(added.out[0] ?? "{}");
  assert.equal(card.title, "Write docs");
  const shown = await run(file, "show", card.id, "--json");
  assert.deepEqual(JSON.parse(shown.out[0] ?? "{}"), card);
  assert.notEqual((await run(file, "show", "nope")).code, 0);
  assert.equal((await run(file, "move", card.id, "doing")).code, 0);
  assert.match((await run(file, "list", "-c", "doing")).out[0] ?? "", /doing  high/);
  assert.deepEqual(JSON.parse((await run(file, "stats", "--json")).out[0] ?? "{}"), {
    todo: 0,
    doing: 1,
    done: 0,
    total: 1,
  });
  assert.deepEqual(JSON.parse((await run(file, "tags", "--json")).out[0] ?? "[]"), [{ tag: "docs", count: 1 }]);
  assert.equal((await run(file, "done", card.id)).code, 0);
  assert.equal((await run(file, "rm", card.id)).code, 0);
});

test("errors have their own exit codes", async () => {
  const file = join(await mkdtemp(join(tmpdir(), "pinboard-cli-")), "b.json");
  assert.equal((await run(file, "fly")).code, 1);
  assert.equal((await run(file, "--colour", "x", "list")).code, 1);
  const missing = await run(file, "move", "nope", "done");
  assert.equal(missing.code, 2);
  assert.match(missing.err[0] ?? "", /no card with id nope/);
});
