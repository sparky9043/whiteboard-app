import * as z from 'zod';

const NewUserSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export { NewUserSchema };