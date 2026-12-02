import * as z from 'zod';

const TokenPayloadSchema = z.object({
  id: z.uuid(),
  username: z.string(),
});

export { TokenPayloadSchema };
