import { NextResponse } from "next/server";
import { getRuntimeMetadata } from "@/lib/runtime";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ runtime: getRuntimeMetadata() });
}
