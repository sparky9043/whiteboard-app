import boardsQueries from "../queries/boards.queries.ts";
import { NotFoundError } from "../errors/http.errors.ts";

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

export default { getBoardsForUser, getBoardById };
