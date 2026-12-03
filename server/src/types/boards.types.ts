import type * as z from 'zod';
import type { NewBoardSchema } from '../schemas/boards.schema.ts';

// What the client sends in POST /api/boards: { title?: string }
export type NewBoard = z.infer<typeof NewBoardSchema>;

// What the service passes to the insert query, after adding the owner and the default title
export interface NewBoardWithOwner {
  title: string;
  ownerId: string;
}

export interface Board {
  id: string;
  title: string;
  ownerId: string | null;
  createdAt: Date;
}
