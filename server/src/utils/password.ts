import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;

const hash = async (rawPassword: string) => {

  return await bcrypt.hash(rawPassword, SALT_ROUNDS);
};

const compare = async (rawPassword: string, passwordHash: string) => {
  return await bcrypt.compare(rawPassword, passwordHash);
};

export default { hash, compare };