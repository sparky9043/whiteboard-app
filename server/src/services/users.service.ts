import usersQueries from "../queries/users.queries.ts";

const getAllUsers = async () => {
  return await usersQueries.getAllUsers();
};

export default { getAllUsers };
