"use client";

import { RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

type GuestbookMessage = {
  id: string;
  author: string;
  body: string;
  handledByPod: string;
  podNamespace: string;
  nodeName: string;
  appVersion: string;
  createdAt: string;
};

type GuestbookListProps = {
  refreshKey: number;
};

function formatTimestamp(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function GuestbookList({ refreshKey }: GuestbookListProps) {
  const [messages, setMessages] = useState<GuestbookMessage[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const fetchMessages = useCallback(async () => {
    try {
      const response = await fetch("/api/messages", { cache: "no-store" });

      if (!response.ok) {
        throw new Error("Failed to load messages.");
      }

      const payload = (await response.json()) as { messages: GuestbookMessage[] };
      setMessages(payload.messages);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  const refreshMessages = useCallback(async () => {
    setStatus("loading");
    await fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchMessages();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchMessages, refreshKey]);

  return (
    <section className="messages-panel" aria-live="polite">
      <div className="messages-header">
        <h2>Messages</h2>
        <button
          className="icon-button"
          type="button"
          onClick={() => void refreshMessages()}
          disabled={status === "loading"}
          title="Refresh messages"
          aria-label="Refresh messages"
        >
          <RefreshCw size={18} aria-hidden="true" />
        </button>
      </div>

      {status === "loading" ? (
        <div className="loading-state">Loading messages...</div>
      ) : null}

      {status === "error" ? (
        <div className="error-state">
          The app is running, but the message API could not be reached.
        </div>
      ) : null}

      {status === "ready" && messages.length === 0 ? (
        <div className="empty-state">No messages yet.</div>
      ) : null}

      {status === "ready" && messages.length > 0 ? (
        <div className="message-list">
          {messages.map((message) => (
            <article className="message-card" key={message.id}>
              <div className="message-meta">
                <span className="message-author">{message.author}</span>
                <time dateTime={message.createdAt}>
                  {formatTimestamp(message.createdAt)}
                </time>
              </div>
              <p className="message-body">{message.body}</p>
              <div className="message-runtime">
                <span className="runtime-badge">
                  Handled by pod: {message.handledByPod}
                </span>
                <span className="runtime-mini">
                  {message.podNamespace} / {message.nodeName} / v{message.appVersion}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
