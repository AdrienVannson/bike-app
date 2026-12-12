import { z } from "zod";

/** Body of every error response (4xx, 5xx). */
export const apiErrorSchema = z.object({
  message: z.string(),
});
export type ApiError = z.infer<typeof apiErrorSchema>;
