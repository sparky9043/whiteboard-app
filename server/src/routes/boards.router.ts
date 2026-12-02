import { Router } from "express";
import * as z from "zod";
import boardsService from "../services/boards.service.ts";
import middleware from "../utils/middleware.ts";
import { BadRequestError } from "../errors/http.errors.ts";

const boardsRouter = Router();

// GET /api/boards: the logged-in user's boards
boardsRouter.get("/", middleware.requireAuth, async (_req, res) => {
  const boards = await boardsService.getBoardsForUser(res.locals.user.id);
  res.json(boards);
});

// GET /api/boards/:id: one board. Any logged-in user with the link can open it.
boardsRouter.get("/:id", middleware.requireAuth, async (req, res) => {
  const result = z.uuid().safeParse(req.params.id);

  if (!result.success) {
    throw new BadRequestError("Invalid board id");
  }

  const board = await boardsService.getBoardById(result.data);
  res.json(board);
});

export default boardsRouter;
