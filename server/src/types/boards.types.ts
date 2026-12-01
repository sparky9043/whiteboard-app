import * as z from 'zod';
import { NewBoardSchema } from '../schemas/boards.schema.ts';

export type NewBoard = z.infer<typeof NewBoardSchema>;

export interface Board {
  id: string;
  title: string;
  ownerId: string | null;
  createdAt: Date;
};