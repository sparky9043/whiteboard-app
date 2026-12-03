import axios from "axios";
import userStorage from "../utils/userStorage";
import type { Board, NewBoard } from "../types/boards.types";

// The Authorization header for the saved user, or an error if nobody is logged in
const authHeader = () => {
  const user = userStorage.loadUser();

  if (!user) {
    throw new Error("You need to log in to see your boards.");
  }

  return { Authorization: `Bearer ${user.token}` };
};

const getBoards = async () => {
  const response = await axios.get<Board[]>('/api/boards', {
    headers: authHeader(),
  });
  return response.data;
};

const getBoardById = async (id: string) => {
  const response = await axios.get<Board>(`/api/boards/${id}`, {
    headers: authHeader(),
  });
  return response.data;
};

// newBoard is the body; the token goes in the headers (the server takes the owner from it)
const createBoard = async (newBoard: NewBoard = {}) => {
  const response = await axios.post<Board>('/api/boards', newBoard, {
    headers: authHeader(),
  });
  return response.data;
};

export default { getBoards, getBoardById, createBoard };
