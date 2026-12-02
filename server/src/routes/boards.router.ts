import { Router } from "express";
import boardsService from "../services/boards.service.ts";
import middleware from "../utils/middleware.ts";

const boardsRouter = Router();

// GET /api/boards: the logged-in user's boards
boardsRouter.get("/", middleware.requireAuth, async (_req, res) => {
  const boards = await boardsService.getBoardsForUser(res.locals.user.id);
  res.json(boards);
});

export default boardsRouter;
