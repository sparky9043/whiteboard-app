import { Router } from "express";
import loginService from "../services/login.service.ts";
import middleware from "../utils/middleware.ts";
import { LoginSchema } from "../schemas/users.schema.ts";

const loginRouter = Router();

loginRouter.post("/", middleware.validateBody(LoginSchema), async (req, res) => {
  const result = await loginService.login(req.body);
  res.status(200).json(result);
});

export default loginRouter;
