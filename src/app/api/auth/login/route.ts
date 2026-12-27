import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { createSession, portalAllows, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  const mfa = String(body.mfa || "");
  const result = await query<{ id: number; role: string; password_hash: string; mfa_code: string | null; status: string }>(
    "SELECT id, role, password_hash, mfa_code, status FROM users WHERE email = $1",
    [email]
  );
  const user = result.rows[0];
  if (!user || user.status !== "active" || !(await verifyPassword(password, user.password_hash))) {
    return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
  }
  if (!portalAllows(user.role)) {
    return NextResponse.json({ error: "This portal does not allow that role" }, { status: 403 });
  }
  if (user.role === "admin" && user.mfa_code && mfa !== user.mfa_code) {
    return NextResponse.json({ error: "Admin MFA code is required", mfaRequired: true }, { status: 401 });
  }
  await createSession(user.id);
  return NextResponse.json({ ok: true, role: user.role });
}
