import express, { type NextFunction, type Request, type Response } from "express";

import { type Board, PinboardError, ValidationError, parseColumn } from "@pinboard/core";

/** Called after every change, to save the board. */
export type Saver = (board: Board) => Promise<void>;

/** Largest request body the API reads. */
export const MAX_BODY = "32kb";

/** The Express app serving one board. */
export function createApp(
  board: Board,
  save: Saver = async () => {},
  options: { log?: boolean } = {},
): express.Express {
  const app = express();
  app.disable("x-powered-by");
  if (options.log) {
    app.use((req, res, next) => {
      res.on("finish", () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode}`));
      next();
    });
  }
  app.use(express.json({ limit: MAX_BODY }));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/cards", (req, res) => {
    const column = req.query.column === undefined ? undefined : parseColumn(req.query.column);
    const tag = typeof req.query.tag === "string" ? req.query.tag : undefined;
    res.json({ cards: board.listCards({ column, tag }) });
  });

  app.post("/cards", async (req, res) => {
    const card = board.addCard(req.body ?? {});
    await save(board);
    res.status(201).location(`/cards/${card.id}`).json(card);
  });

  app.get("/cards/:id", (req, res) => {
    res.json(board.getCard(req.params.id));
  });

  app.patch("/cards/:id", async (req, res) => {
    const card = board.updateCard(req.params.id, req.body ?? {});
    await save(board);
    res.json(card);
  });

  app.post("/cards/:id/move", async (req, res) => {
    const to = (req.body ?? {}).column;
    if (to === undefined) throw new ValidationError("column", "is required");
    const card = board.moveCard(req.params.id, parseColumn(to));
    await save(board);
    res.json(card);
  });

  app.delete("/cards/:id", async (req, res) => {
    board.removeCard(req.params.id);
    await save(board);
    res.status(204).end();
  });

  app.get("/tags", (_req, res) => {
    res.json({ tags: board.tagCounts() });
  });

  app.get("/stats", (_req, res) => {
    res.json(board.stats());
  });

  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: "no such route" });
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof PinboardError) {
      const body: Record<string, string> = { error: error.message };
      if (error instanceof ValidationError) body.field = error.field;
      res.status(error.status).json(body);
      return;
    }
    console.error(error);
    res.status(500).json({ error: "internal error" });
  });

  return app;
}
