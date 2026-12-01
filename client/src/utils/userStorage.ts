import type { LoginResponse } from "../types/users.types";

const STORAGE_KEY = 'loggedInUser';

const saveUser = (user: LoginResponse): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
};

const loadUser = (): LoginResponse | null => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) as LoginResponse : null;
};

const clearUser = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

export default { saveUser, loadUser, clearUser };