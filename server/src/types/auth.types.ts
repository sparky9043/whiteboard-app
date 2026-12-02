import * as z from 'zod';
import { TokenPayloadSchema } from '../schemas/auth.schema.ts';

export type TokenPayload = z.infer<typeof TokenPayloadSchema>;
