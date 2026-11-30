import type { Request, Response, NextFunction } from "express";
import type * as z from "zod";
import logger from "./logger.ts";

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

  res.status(500).json({
    error: {
      message: "Interal Server Error",
    }
  });
};

export default { validateBody, errorHandler };
