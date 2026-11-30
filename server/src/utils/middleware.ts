import type { Request, Response, NextFunction } from "express";
import type * as z from "zod";

const validateBody = <T>(schema: z.ZodType<T>) => {
  return (req: Request<Record<string, string>, unknown, T>, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body);
    next();
  };
};

const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof Error) {
    res.status(500).json({
      error: {
        message: err.message,
      }
    });
  }
};

export default { validateBody, errorHandler };
