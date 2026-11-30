import type { Request, Response, NextFunction } from "express";
import { NewUserSchema } from '../schemas/users.schema.ts';
import type { NewUser } from "../types/users.types.ts";

const newUserValidation = (req: Request<unknown, unknown, NewUser>, _res: Response, next: NextFunction) => {
  try {
    const body = req.body;

    const newUser = NewUserSchema.parse(body);

    req.body = newUser;

    next();

  } catch (error) {
    next(error);
  }
};

export default { newUserValidation };