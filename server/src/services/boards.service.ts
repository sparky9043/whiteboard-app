import boardsQueries from "../queries/boards.queries.ts";
import { NotFoundError } from "../errors/http.errors.ts";
import type { NewBoard } from "../types/boards.types.ts";

const DEFAULT_TITLE = "Untitled board";

const getBoardsForUser = async (userId: string) => {
  return await boardsQueries.getBoardsByOwnerId(userId);
};

const getBoardById = async (id: string) => {
  const board = await boardsQueries.getBoardById(id);

  if (!board) {
    throw new NotFoundError("Board not found");
  }

  return board;
};

// userId comes from the verified token (res.locals.user.id), never from the request body
const createBoard = async (newBoard: NewBoard, userId: string) => {
  return await boardsQueries.createBoard({
    title: newBoard.title ?? DEFAULT_TITLE,
    ownerId: userId,
  });
};

export default { getBoardsForUser, getBoardById, createBoard };
