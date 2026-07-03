"use client";

import { Send } from "lucide-react";
import { FormEvent, useState } from "react";
import { MAX_MESSAGE_LENGTH } from "@/lib/validation";

type GuestbookFormProps = {
  onMessageCreated: () => void;
};

export function GuestbookForm({ onMessageCreated }: GuestbookFormProps) {
  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting">("idle");
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("submitting");
    setError(null);

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ author, body })
      });

      const payload = (await response.json()) as {
        error?: string;
        details?: string[];
      };

      if (!response.ok) {
        setError(payload.details?.[0] ?? payload.error ?? "Unable to save message.");
        return;
      }

      setAuthor("");
      setBody("");
      onMessageCreated();
    } catch {
      setError("Unable to reach the guestbook API.");
    } finally {
      setStatus("idle");
    }
  }

  const isSubmitting = status === "submitting";

  return (
    <form className="form-panel" onSubmit={handleSubmit}>
      <h2>Add a message</h2>

      <div className="field-group">
        <label htmlFor="author">Name</label>
        <input
          id="author"
          name="author"
          autoComplete="name"
          maxLength={80}
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          placeholder="Ada Lovelace"
          required
        />
      </div>

      <div className="field-group">
        <label htmlFor="body">Message</label>
        <textarea
          id="body"
          name="body"
          maxLength={MAX_MESSAGE_LENGTH}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Kubernetes makes more sense when you can see the pieces talk."
          required
        />
      </div>

      <div className="button-row">
        <span className="character-count">
          {body.length}/{MAX_MESSAGE_LENGTH}
        </span>
        <button className="primary-button" type="submit" disabled={isSubmitting}>
          <Send size={17} aria-hidden="true" />
          {isSubmitting ? "Saving" : "Sign guestbook"}
        </button>
      </div>

      {error ? <p className="form-message">{error}</p> : null}
    </form>
  );
}
