import { z } from 'zod'

export const SetupStatusSchema = z.object({
  needsSetup: z.boolean(),
  dataDir: z.string().optional(),
})

export type SetupStatus = z.infer<typeof SetupStatusSchema>
