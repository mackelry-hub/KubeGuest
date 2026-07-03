import { describe, expect, it } from "vitest";
import {
  MAX_MESSAGE_LENGTH,
  MessageValidationError,
  parseMessageInput
} from "@/lib/validation";

describe("parseMessageInput", () => {
  it("trims and returns valid message input", () => {
    expect(
      parseMessageInput({
        author: "  Ada Lovelace  ",
        body: "  Kubernetes is clearer with a tiny app.  "
      })
    ).toEqual({
      author: "Ada Lovelace",
      body: "Kubernetes is clearer with a tiny app."
    });
  });

  it("rejects blank author and body values", () => {
    expect(() => parseMessageInput({ author: " ", body: "" })).toThrow(
      MessageValidationError
    );

    try {
      parseMessageInput({ author: " ", body: "" });
    } catch (error) {
      expect(error).toBeInstanceOf(MessageValidationError);
      expect((error as MessageValidationError).issues).toContain("Author is required.");
      expect((error as MessageValidationError).issues).toContain("Message is required.");
    }
  });

  it("rejects messages that exceed the length limit", () => {
    expect(() =>
      parseMessageInput({
        author: "Ada",
        body: "x".repeat(MAX_MESSAGE_LENGTH + 1)
      })
    ).toThrow(MessageValidationError);
  });
});
