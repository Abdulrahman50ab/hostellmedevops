import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Login required" }, { status: 401 });
  const { id } = await context.params;
  const chat = await query("SELECT * FROM conversations WHERE id = $1 AND (student_id = $2 OR owner_id = $2)", [id, user.id]);
  if (!chat.rows[0]) return NextResponse.json({ error: "Chat not found" }, { status: 404 });
  const messages = await query("SELECT * FROM messages WHERE conversation_id = $1 ORDER BY id", [id]);
  return NextResponse.json({ chat: chat.rows[0], messages: messages.rows });
}
