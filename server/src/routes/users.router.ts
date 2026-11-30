import { Router } from "express";
import usersService from "../services/users.service.ts";
import middleware from "../utils/middleware.ts";
import { NewUserSchema } from "../schemas/users.schema.ts";

const usersRouter = Router();

usersRouter.get("/", async (_req, res) => {
  const users = await usersService.getAllUsers();
  res.json(users);
});

usersRouter.post("/", middleware.validateBody(NewUserSchema), async (req, res) => {
  const { username, password } = req.body;
  const user = await usersService.createUser({ username, password });
  res.status(201).json(user);
});

export default usersRouter;
