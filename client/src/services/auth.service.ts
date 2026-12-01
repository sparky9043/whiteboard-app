import type { LoginCredentials, LoginResponse } from "../types/users.types";
import axios from "axios";

const login = async (loginCredentials: LoginCredentials) => {
  const response = await axios.post<LoginResponse>('/api/login', loginCredentials);
  return response.data;
};

export default { login };
