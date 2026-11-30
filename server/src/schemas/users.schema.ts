import * as z from 'zod';

const NewUserSchema = z.object({
  username: z.string().trim().min(3).max(30),
  password: z.string().min(8).max(72),
});

const LoginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});

export { NewUserSchema, LoginSchema };
