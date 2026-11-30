import { Router } from "express";
import * as z from "zod";
import usersService from "../services/users.service.ts";
import middleware from "../utils/middleware.ts";
import { NewUserSchema } from "../schemas/users.schema.ts";
import { BadRequestError } from "../errors/http.errors.ts";

const usersRouter = Router();

usersRouter.get("/", async (_req, res) => {
  const users = await usersService.getAllUsers();
  res.json(users);
});

usersRouter.get("/:id", async (req, res) => {
  const { id } = req.params;

  if (!z.uuid().safeParse(id).success) {
    throw new BadRequestError("Invalid user id");
  }

  const user = await usersService.getUserById(id);
  res.json(user);
});

usersRouter.post("/", middleware.validateBody(NewUserSchema), async (req, res) => {
  const { username, password } = req.body;
  const user = await usersService.createUser({ username, password });
  res.status(201).json(user);
});

export default usersRouter;
