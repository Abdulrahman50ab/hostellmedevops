import { NextResponse } from "next/server";
import { clearSession, currentUser } from "@/lib/auth";

export async function GET() {
  const user = await currentUser();
  return NextResponse.json({ user });
}

export async function DELETE() {
  await clearSession();
  return NextResponse.json({ ok: true });
}
