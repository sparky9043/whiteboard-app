import jwt from "jsonwebtoken";
import usersQueries from "../queries/users.queries.ts";
import password from "../utils/password.ts";
import config from "../utils/config.ts";
import { UnauthorizedError } from "../errors/http.errors.ts";
import type { LoginCredentials } from "../types/users.types.ts";

// Token lifetime in seconds: 60 seconds * 60 minutes = 3600 seconds = 1 hour
const TOKEN_EXPIRES_IN_SECONDS = 60 * 60;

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

  const token = jwt.sign(
    { id: user.id, username: user.username },
    config.JWT_SECRET,
    { expiresIn: TOKEN_EXPIRES_IN_SECONDS }
  );

  return { token, id: user.id, username: user.username };
};

export default { login };
