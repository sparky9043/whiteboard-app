import type * as z from 'zod';
import type { TokenPayloadSchema } from '../schemas/auth.schema.ts';

export type TokenPayload = z.infer<typeof TokenPayloadSchema>;
