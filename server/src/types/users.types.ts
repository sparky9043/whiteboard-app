import type * as z from 'zod';
import type { NewUserSchema, LoginSchema } from '../schemas/users.schema.ts';

export interface PublicUser {
  id: string;
  username: string;
  createdAt: Date;
}

// What the client sends in POST /api/users
export type NewUser = z.infer<typeof NewUserSchema>;

// What the service passes to the queries file after hashing
export interface NewUserWithPasswordHash {
  username: string;
  passwordHash: string;
}

// A user row including the hash; only used inside the server to check passwords
export interface UserWithPasswordHash extends PublicUser {
  passwordHash: string;
}

// What the client sends in POST /api/login
export type LoginCredentials = z.infer<typeof LoginSchema>;
