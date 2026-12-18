import { z } from "zod";

export const MAX_MESSAGE_CHARS = 4000;
export const MAX_MESSAGES = 24;

export const MentorRequest = z.object({
  mode: z.enum(["mentor", "project", "debug"]).default("mentor"),
  context: z
    .object({
      component: z.string().max(80).optional(),
      lesson: z.string().max(80).optional(),
      project: z.string().max(80).optional(),
    })
    .default({}),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(MAX_MESSAGE_CHARS) }))
    .min(1)
    .max(MAX_MESSAGES)
    .refine((m) => m[m.length - 1].role === "user", "The last message must come from the user."),
});

export type MentorRequest = z.infer<typeof MentorRequest>;
