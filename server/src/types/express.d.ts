import { TokenPayload } from "./auth.types.ts";

declare global {
  namespace Express {
    interface Locals {
      token: string | null;
      user: TokenPayload;
    }
  }
}
