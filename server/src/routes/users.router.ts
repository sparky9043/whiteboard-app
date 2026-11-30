import { Router } from "express";
import usersService from "../services/users.service.ts";

const usersRouter = Router();

usersRouter.get("/", async (_req, res) => {
  const users = await usersService.getAllUsers();
  res.json(users);
});

export default usersRouter;
