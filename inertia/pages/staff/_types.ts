import { z } from 'zod'

export const IdNameSchema = z.object({ id: z.string(), name: z.string() }).passthrough()
