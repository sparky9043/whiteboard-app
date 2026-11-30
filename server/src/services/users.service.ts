import usersQueries from "../queries/users.queries.ts";

const getAllUsers = async () => {
  return usersQueries.getAllUsers();
};

export default { getAllUsers };
