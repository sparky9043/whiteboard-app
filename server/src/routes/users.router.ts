import { Router } from "express";
import usersService from "../services/users.service.ts";
import type { NewUser } from "../types/users.types.ts";

const usersRouter = Router();

usersRouter.get("/", async (_req, res) => {
  const users = await usersService.getAllUsers();
  res.json(users);
});

usersRouter.post("/", async (req, res) => {
  const { username, password } = req.body as NewUser;
  const user = await usersService.createUser({ username, password });
  res.status(201).json(user);
});

export default usersRouter;
