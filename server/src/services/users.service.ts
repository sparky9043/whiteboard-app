import bcrypt from "bcrypt";
import usersQueries from "../queries/users.queries.ts";
import type { NewUser } from "../types/users.types.ts";
import { NotFoundError } from "../errors/http.errors.ts";

const SALT_ROUNDS = 10;

const getAllUsers = async () => {
  return await usersQueries.getAllUsers();
};

const getUserById = async (id: string) => {
  const user = await usersQueries.getUserById(id);

  if (!user) {
    throw new NotFoundError("User not found");
  }

  return user;
};

const createUser = async (newUser: NewUser) => {
  const passwordHash = await bcrypt.hash(newUser.password, SALT_ROUNDS);

  return await usersQueries.createUser({
    username: newUser.username,
    passwordHash,
  });
};

export default { getAllUsers, getUserById, createUser };
