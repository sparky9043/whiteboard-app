import jwt from 'jsonwebtoken';
import type { TokenPayload } from "../types/auth.types.ts";
import config from "./config.ts";
import { UnauthorizedError } from '../errors/http.errors.ts';
import { TokenPayloadSchema } from '../schemas/auth.schema.ts';

// Token Expiration in Seconds. Expires in 1 hr = 60 min = 60 min * 60 s/min = 3600 s
const TOKEN_EXPIRES_IN_SECONDS = 60 * 60;

const getSecret = (): string => {
  if (!config.JWT_SECRET) {
    throw new Error("JWT_SECRET is not set");
  }

  return config.JWT_SECRET;
};

const sign = (payload: TokenPayload) => {
  return jwt.sign({ id: payload.id, username: payload.username }, getSecret(), { expiresIn: TOKEN_EXPIRES_IN_SECONDS });
};

const verify = (token: string): TokenPayload => {
  const secret = getSecret();

  let decoded: unknown;
  try {
    decoded = jwt.verify(token, secret);
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }

  const result = TokenPayloadSchema.safeParse(decoded);

  if (!result.success) {
    throw new UnauthorizedError('Invalid or expired token');
  }

  return result.data;
};

export default { sign, verify };