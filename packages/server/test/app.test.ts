import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";

import { Board } from "@pinboard/core";

import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";

let base = "";
let close = () => {};
let saves = 0;

before(async () => {
  const server = createApp(new Board(), async () => {
    saves += 1;
  }).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  close = () => server.close();
});

after(() => close());

async function call(method: string, path: string, body?: unknown): Promise<Response> {
  return fetch(base + path, {
    method,
    headers: body === undefined ? {} : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

test("cards: add, move, read, delete", async () => {
  const created = await call("POST", "/cards", { title: "Ship it", tags: ["release"] });
  assert.equal(created.status, 201);
  const card = await created.json();
  assert.equal(created.headers.get("location"), `/cards/${card.id}`);
  assert.equal((await (await call("POST", `/cards/${card.id}/move`, { column: "doing" })).json()).column, "doing");
  assert.equal((await call("GET", `/cards/${card.id}`)).status, 200);
  assert.deepEqual(await (await call("GET", "/stats")).json(), { todo: 0, doing: 1, done: 0, total: 1 });
  assert.deepEqual(await (await call("GET", "/tags")).json(), { tags: [{ tag: "release", count: 1 }] });
  assert.equal((await call("DELETE", `/cards/${card.id}`)).status, 204);
  assert.equal((await call("GET", `/cards/${card.id}`)).status, 404);
  assert.equal(saves, 3);
});

test("validation errors name the field", async () => {
  const res = await call("POST", "/cards", { title: "" });
  assert.equal(res.status, 422);
  assert.equal((await res.json()).field, "title");
  assert.equal((await call("GET", "/cards?column=later")).status, 422);
});

test("settings from the environment", () => {
  assert.deepEqual(loadConfig({}), { port: 4000, host: "127.0.0.1", file: "pinboard.json", log: false });
  assert.equal(loadConfig({ PINBOARD_LOG: "1" }).log, true);
  assert.equal(loadConfig({ PINBOARD_PORT: "8080", PINBOARD_FILE: "x.json" }).file, "x.json");
  assert.throws(() => loadConfig({ PINBOARD_PORT: "0" }), /PINBOARD_PORT/);
});
