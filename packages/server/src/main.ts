import { loadBoard, saveBoard } from "@pinboard/core";

import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const board = await loadBoard(config.file);
const server = createApp(board, (b) => saveBoard(config.file, b), { log: config.log }).listen(config.port, config.host, () => {
  console.log(`pinboard server on http://${config.host}:${config.port} (board in ${config.file})`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
