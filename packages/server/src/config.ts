import { ValidationError, boardFile } from "@pinboard/core";

/** The server's settings. */
export interface ServerConfig {
  port: number;
  host: string;
  /** The board file (see `boardFile` in @pinboard/core). */
  file: string;
  /** Log one line per request. */
  log: boolean;
}

export const DEFAULT_PORT = 4000;
export const DEFAULT_HOST = "127.0.0.1";

/** Reads PINBOARD_PORT, PINBOARD_HOST, PINBOARD_FILE and PINBOARD_LOG; each has a default. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const raw = env.PINBOARD_PORT?.trim();
  const port = raw ? Number(raw) : DEFAULT_PORT;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new ValidationError("PINBOARD_PORT", `must be a port number, got ${JSON.stringify(raw)}`);
  }
  const log = env.PINBOARD_LOG?.trim().toLowerCase();
  return {
    port,
    host: env.PINBOARD_HOST?.trim() || DEFAULT_HOST,
    file: boardFile(env),
    log: log === "1" || log === "true",
  };
}
