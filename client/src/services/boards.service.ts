import axios from "axios";
import userStorage from "../utils/userStorage";
import type { Board } from "../types/boards.types";

const getBoards = async () => {
  const user = userStorage.loadUser();

  if (!user) {
    throw new Error("You need to log in to see your boards.");
  }

  const response = await axios.get<Board[]>('/api/boards', {
    headers: { Authorization: `Bearer ${user.token}` },
  });
  return response.data;
};

export default { getBoards };
