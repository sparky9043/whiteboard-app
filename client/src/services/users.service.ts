import type { LoginCredentials } from "../types/users.types";
import axios from "axios";

const login = async (loginCredentials: LoginCredentials) => {
  return await axios.post('/api/login', loginCredentials);
};

export default { login };
