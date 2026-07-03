import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createMessage,
  listMessages,
  type MessageRepository
} from "@/lib/message-service";

vi.mock("@/lib/db", () => ({
  prisma: {
    message: {}
  }
}));

function createRepository(): MessageRepository {
  return {
    findMany: vi.fn(async () => [
      {
        id: "message-2",
        author: "Grace Hopper",
        body: "Services keep Pod replacement boring.",
        handledByPod: "kubeguest-app-7d9f8c9b6f-x2abc",
        podNamespace: "kubeguest",
        nodeName: "minikube",
        appVersion: "0.1.0",
        createdAt: new Date("2026-07-03T11:00:00.000Z")
      },
      {
        id: "message-1",
        author: "Ada Lovelace",
        body: "Small systems are good teaching tools.",
        handledByPod: "kubeguest-app-7d9f8c9b6f-r9q2m",
        podNamespace: "kubeguest",
        nodeName: "minikube",
        appVersion: "0.1.0",
        createdAt: new Date("2026-07-03T10:00:00.000Z")
      }
    ]),
    create: vi.fn(async ({ data }) => ({
      id: "message-3",
      author: data.author,
      body: data.body,
      handledByPod: data.handledByPod,
      podNamespace: data.podNamespace,
      nodeName: data.nodeName,
      appVersion: data.appVersion,
      createdAt: new Date("2026-07-03T12:00:00.000Z")
    }))
  };
}

describe("message service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  it("lists the latest messages with API-friendly timestamps", async () => {
    const repository = createRepository();

    await expect(listMessages(repository)).resolves.toEqual([
      {
        id: "message-2",
        author: "Grace Hopper",
        body: "Services keep Pod replacement boring.",
        handledByPod: "kubeguest-app-7d9f8c9b6f-x2abc",
        podNamespace: "kubeguest",
        nodeName: "minikube",
        appVersion: "0.1.0",
        createdAt: "2026-07-03T11:00:00.000Z"
      },
      {
        id: "message-1",
        author: "Ada Lovelace",
        body: "Small systems are good teaching tools.",
        handledByPod: "kubeguest-app-7d9f8c9b6f-r9q2m",
        podNamespace: "kubeguest",
        nodeName: "minikube",
        appVersion: "0.1.0",
        createdAt: "2026-07-03T10:00:00.000Z"
      }
    ]);

    expect(repository.findMany).toHaveBeenCalledWith({
      orderBy: { createdAt: "desc" },
      take: 50
    });
  });

  it("validates, normalizes, and creates messages", async () => {
    const repository = createRepository();

    await expect(
      createMessage(
        {
          author: "  Katherine Johnson  ",
          body: "  Probes make health visible.  "
        },
        repository
      )
    ).resolves.toEqual({
      id: "message-3",
      author: "Katherine Johnson",
      body: "Probes make health visible.",
      handledByPod: "local-runtime",
      podNamespace: "local",
      nodeName: "local-node",
      appVersion: "0.1.0",
      createdAt: "2026-07-03T12:00:00.000Z"
    });

    expect(repository.create).toHaveBeenCalledWith({
      data: {
        author: "Katherine Johnson",
        body: "Probes make health visible.",
        handledByPod: "local-runtime",
        podNamespace: "local",
        nodeName: "local-node",
        appVersion: "0.1.0"
      }
    });
  });

  it("stores pod metadata when environment values are present", async () => {
    vi.stubEnv("POD_NAME", "kubeguest-app-7d9f8c9b6f-x2abc");
    vi.stubEnv("POD_NAMESPACE", "kubeguest");
    vi.stubEnv("NODE_NAME", "worker-a");
    vi.stubEnv("APP_VERSION", "2026.07.03");
    const repository = createRepository();

    await createMessage(
      {
        author: "Dorothy Vaughan",
        body: "The Service can choose any healthy app Pod."
      },
      repository
    );

    expect(repository.create).toHaveBeenCalledWith({
      data: {
        author: "Dorothy Vaughan",
        body: "The Service can choose any healthy app Pod.",
        handledByPod: "kubeguest-app-7d9f8c9b6f-x2abc",
        podNamespace: "kubeguest",
        nodeName: "worker-a",
        appVersion: "2026.07.03"
      }
    });
  });
});
