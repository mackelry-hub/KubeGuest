import { prisma } from "@/lib/db";
import { getMessageRuntimeFields } from "@/lib/runtime";
import { parseMessageInput, type CreateMessageInput } from "@/lib/validation";

const MESSAGE_LIMIT = 50;

export type GuestbookMessage = {
  id: string;
  author: string;
  body: string;
  handledByPod: string;
  podNamespace: string;
  nodeName: string;
  appVersion: string;
  createdAt: string;
};

type StoredMessage = {
  id: string;
  author: string;
  body: string;
  handledByPod: string;
  podNamespace: string;
  nodeName: string;
  appVersion: string;
  createdAt: Date;
};

type MessageCreateData = CreateMessageInput & {
  handledByPod: string;
  podNamespace: string;
  nodeName: string;
  appVersion: string;
};

export type MessageRepository = {
  findMany(args: {
    orderBy: { createdAt: "desc" };
    take: number;
  }): Promise<StoredMessage[]>;
  create(args: { data: MessageCreateData }): Promise<StoredMessage>;
};

function toGuestbookMessage(message: StoredMessage): GuestbookMessage {
  return {
    id: message.id,
    author: message.author,
    body: message.body,
    handledByPod: message.handledByPod,
    podNamespace: message.podNamespace,
    nodeName: message.nodeName,
    appVersion: message.appVersion,
    createdAt: message.createdAt.toISOString()
  };
}

export async function listMessages(
  repository: MessageRepository = prisma.message
): Promise<GuestbookMessage[]> {
  const messages = await repository.findMany({
    orderBy: { createdAt: "desc" },
    take: MESSAGE_LIMIT
  });

  return messages.map(toGuestbookMessage);
}

export async function createMessage(
  input: unknown,
  repository: MessageRepository = prisma.message
): Promise<GuestbookMessage> {
  const data = parseMessageInput(input);
  const message = await repository.create({
    data: {
      ...data,
      ...getMessageRuntimeFields()
    }
  });

  return toGuestbookMessage(message);
}
