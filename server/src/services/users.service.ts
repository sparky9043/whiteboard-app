import bcrypt from "bcrypt";
import usersQueries from "../queries/users.queries.ts";
import type { NewUser } from "../types/users.types.ts";

const SALT_ROUNDS = 10;

const getAllUsers = async () => {
  return await usersQueries.getAllUsers();
};

const createUser = async (newUser: NewUser) => {
  const passwordHash = await bcrypt.hash(newUser.password, SALT_ROUNDS);

  return await usersQueries.createUser({
    username: newUser.username,
    passwordHash,
  });
};

export default { getAllUsers, createUser };
