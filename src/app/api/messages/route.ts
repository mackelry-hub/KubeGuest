import { NextResponse } from "next/server";
import { createMessage, listMessages } from "@/lib/message-service";
import { MessageValidationError } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const messages = await listMessages();
    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Failed to list messages", error);
    return NextResponse.json(
      { error: "Unable to load guestbook messages." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const payload = await request.json().catch(() => null);
    const message = await createMessage(payload);

    return NextResponse.json({ message }, { status: 201 });
  } catch (error) {
    if (error instanceof MessageValidationError) {
      return NextResponse.json(
        { error: "Invalid guestbook message.", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Failed to create message", error);
    return NextResponse.json(
      { error: "Unable to save guestbook message." },
      { status: 500 }
    );
  }
}
