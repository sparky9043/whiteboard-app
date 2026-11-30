import bcrypt from 'bcrypt';

const hash = async (rawPassword: string) => {
  const SALT_ROUNDS = 10;

  return await bcrypt.hash(rawPassword, SALT_ROUNDS);
};

const compare = async (rawPassword: string, passwordHash: string) => {
  return await bcrypt.compare(rawPassword, passwordHash);
};

export default { hash, compare };