import { z } from "zod";

export const MAX_AUTHOR_LENGTH = 80;
export const MAX_MESSAGE_LENGTH = 500;

const messageInputSchema = z.object({
  author: z
    .string({
      required_error: "Author is required.",
      invalid_type_error: "Author must be text."
    })
    .trim()
    .min(1, "Author is required.")
    .max(MAX_AUTHOR_LENGTH, `Author must be ${MAX_AUTHOR_LENGTH} characters or fewer.`),
  body: z
    .string({
      required_error: "Message is required.",
      invalid_type_error: "Message must be text."
    })
    .trim()
    .min(1, "Message is required.")
    .max(MAX_MESSAGE_LENGTH, `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`)
});

export type CreateMessageInput = z.infer<typeof messageInputSchema>;

export class MessageValidationError extends Error {
  readonly issues: string[];

  constructor(issues: string[]) {
    super("Invalid guestbook message.");
    this.name = "MessageValidationError";
    this.issues = issues;
  }
}

export function parseMessageInput(input: unknown): CreateMessageInput {
  const result = messageInputSchema.safeParse(input);

  if (!result.success) {
    throw new MessageValidationError(
      result.error.issues.map((issue) => issue.message)
    );
  }

  return result.data;
}
