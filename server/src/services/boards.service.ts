import boardsQueries from "../queries/boards.queries.ts";

const getBoardsForUser = async (userId: string) => {
  return await boardsQueries.getBoardsByOwnerId(userId);
};

export default { getBoardsForUser };
