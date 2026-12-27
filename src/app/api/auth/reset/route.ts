import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";

export async function POST(request: Request) {
  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (password.length < 8) return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
  const hash = await bcrypt.hash(password, 10);
  const result = await query("UPDATE users SET password_hash = $1 WHERE email = $2", [hash, email]);
  if (!result.rowCount) return NextResponse.json({ error: "Email was not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
