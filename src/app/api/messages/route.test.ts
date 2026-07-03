import { beforeEach, describe, expect, it, vi } from "vitest";
import { MessageValidationError } from "@/lib/validation";

vi.mock("@/lib/message-service", () => ({
  createMessage: vi.fn(),
  listMessages: vi.fn()
}));

import { createMessage, listMessages } from "@/lib/message-service";
import { GET, POST } from "./route";

const mockedCreateMessage = vi.mocked(createMessage);
const mockedListMessages = vi.mocked(listMessages);

describe("/api/messages route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns messages from the service", async () => {
    mockedListMessages.mockResolvedValueOnce([
      {
        id: "message-1",
        author: "Ada Lovelace",
        body: "A useful Kubernetes demo.",
        handledByPod: "pod-a",
        podNamespace: "kubeguest",
        nodeName: "node-a",
        appVersion: "0.1.0",
        createdAt: "2026-07-03T10:00:00.000Z"
      }
    ]);

    const response = await GET();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      messages: [
        {
          id: "message-1",
          author: "Ada Lovelace",
          body: "A useful Kubernetes demo.",
          handledByPod: "pod-a",
          podNamespace: "kubeguest",
          nodeName: "node-a",
          appVersion: "0.1.0",
          createdAt: "2026-07-03T10:00:00.000Z"
        }
      ]
    });
  });

  it("creates a message", async () => {
    mockedCreateMessage.mockResolvedValueOnce({
      id: "message-2",
      author: "Grace Hopper",
      body: "The API route stays thin.",
      handledByPod: "pod-b",
      podNamespace: "kubeguest",
      nodeName: "node-b",
      appVersion: "0.1.0",
      createdAt: "2026-07-03T11:00:00.000Z"
    });

    const request = new Request("http://localhost/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        author: "Grace Hopper",
        body: "The API route stays thin."
      })
    });

    const response = await POST(request);

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      message: {
        id: "message-2",
        author: "Grace Hopper",
        body: "The API route stays thin.",
        handledByPod: "pod-b",
        podNamespace: "kubeguest",
        nodeName: "node-b",
        appVersion: "0.1.0",
        createdAt: "2026-07-03T11:00:00.000Z"
      }
    });
  });

  it("returns 400 for validation errors", async () => {
    mockedCreateMessage.mockRejectedValueOnce(
      new MessageValidationError(["Message is required."])
    );

    const request = new Request("http://localhost/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "Ada", body: "" })
    });

    const response = await POST(request);

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Invalid guestbook message.",
      details: ["Message is required."]
    });
  });
});
