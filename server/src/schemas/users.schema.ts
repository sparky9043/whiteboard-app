import * as z from 'zod';

const NewUserSchema = z.object({
  username: z.string().trim().min(3).max(30),
  password: z.string().min(8).max(72),
});

export { NewUserSchema };
