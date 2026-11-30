import type { Request, Response, NextFunction } from "express";
import type * as z from "zod";

const validateBody = <T>(schema: z.ZodType<T>) => {
  return (req: Request<Record<string, string>, unknown, T>, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body);
    next();
  };
};

export default { validateBody };
