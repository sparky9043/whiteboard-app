import usersQueries from "../queries/users.queries.ts";
import type { NewUser } from "../types/users.types.ts";
import { NotFoundError } from "../errors/http.errors.ts";
import password from "../utils/password.ts";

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
  const passwordHash = await password.hash(newUser.password);

  return await usersQueries.createUser({
    username: newUser.username,
    passwordHash,
  });
};

export default { getAllUsers, getUserById, createUser };
