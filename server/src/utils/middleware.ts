import type { Request, Response, NextFunction } from "express";
import type * as z from "zod";
import { ZodError } from "zod";
import logger from "./logger.ts";
import { HttpError, UnauthorizedError } from "../errors/http.errors.ts";
import token from "./token.ts";

const BEARER_PREFIX = "Bearer ";

const validateBody = <T>(schema: z.ZodType<T>) => {
  return (req: Request<Record<string, string>, unknown, T>, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body);
    next();
  };
};

const tokenExtractor = (req: Request, res: Response, next: NextFunction) => {   // CHANGED: _res → res (used now)
  const authorization = req.get("authorization");

  let token: string | null = null;

  if (authorization?.startsWith(BEARER_PREFIX)) {
    // CHANGED: take everything after "Bearer "; an empty result becomes null
    token = authorization.substring(BEARER_PREFIX.length).trim() || null;
  }

  res.locals.token = token;   // CHANGED: stored on res.locals; the real header is untouched

  next();   // CHANGED: always continues; rejecting is a separate job for later (requireAuth)
};

// Use on routes that need a logged-in user. Runs after tokenExtractor (mounted in app.ts).
const requireAuth = (_req: Request, res: Response, next: NextFunction) => {
  if (!res.locals.token) {
    throw new UnauthorizedError("Token missing");
  }

  res.locals.user = token.verify(res.locals.token);   // throws 401 if invalid or expired

  next();
};

const errorHandler = (err: unknown, _req: Request, res: Response, next: NextFunction) => {
  logger.error(err);

  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        message: err.issues
          .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
          .join(", "),
      }
    });
    return;
  }

  if (err instanceof HttpError) {
    res.status(err.status).json({
      error: {
        message: err.message,
      }
    });
    return;
  }

  res.status(500).json({
    error: {
      message: "Internal Server Error",
    }
  });
};

export default { validateBody, errorHandler, tokenExtractor, requireAuth };
