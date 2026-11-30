import type { Request, Response, NextFunction } from "express";
import type * as z from "zod";
import { ZodError } from "zod";
import logger from "./logger.ts";
import { HttpError } from "../errors/http.errors.ts";

const validateBody = <T>(schema: z.ZodType<T>) => {
  return (req: Request<Record<string, string>, unknown, T>, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body);
    next();
  };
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

export default { validateBody, errorHandler };
