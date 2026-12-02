import usersQueries from "../queries/users.queries.ts";
import password from "../utils/password.ts";
import config from "../utils/config.ts";
import { UnauthorizedError } from "../errors/http.errors.ts";
import type { LoginCredentials } from "../types/users.types.ts";
import token from "../utils/token.ts";


const login = async (credentials: LoginCredentials) => {
  const user = await usersQueries.getUserWithPasswordHashByUsername(credentials.username);

  const isPasswordCorrect = user
    ? await password.compare(credentials.password, user.passwordHash)
    : false;

  // Same error for "no such user" and "wrong password", so usernames can't be probed
  if (!user || !isPasswordCorrect) {
    throw new UnauthorizedError("Invalid username or password");
  }

  if (!config.JWT_SECRET) {
    throw new Error("JWT_SECRET is not set");
  }

  const newToken = token.sign({ id: user.id, username: user.username });

  return { token: newToken, id: user.id, username: user.username };
};

export default { login };
