import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { createSession, portalAllows } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const phone = String(body.phone || "").trim();
  const code = body.code ? String(body.code) : "";
  if (!phone) return NextResponse.json({ error: "Phone is required" }, { status: 400 });

  if (!code) {
    const generated = String(Math.floor(100000 + Math.random() * 900000));
    await query("INSERT INTO otp_challenges (phone, code, expires_at) VALUES ($1, $2, NOW() + INTERVAL '10 minutes')", [phone, generated]);
    return NextResponse.json({ ok: true, demoOtp: generated });
  }

  const challenge = await query<{ id: number }>(
    "SELECT id FROM otp_challenges WHERE phone = $1 AND code = $2 AND consumed = FALSE AND expires_at > NOW() ORDER BY id DESC LIMIT 1",
    [phone, code]
  );
  if (!challenge.rows[0]) return NextResponse.json({ error: "OTP is invalid or expired" }, { status: 401 });
  await query("UPDATE otp_challenges SET consumed = TRUE WHERE id = $1", [challenge.rows[0].id]);

  let user = await query<{ id: number; role: string; status: string }>("SELECT id, role, status FROM users WHERE phone = $1", [phone]);
  if (!user.rows[0]) {
    user = await query(
      "INSERT INTO users (role, name, phone, status) VALUES ('student', $1, $2, 'active') RETURNING id, role, status",
      [String(body.name || "Student"), phone]
    );
  }
  if (user.rows[0].status !== "active" || !portalAllows(user.rows[0].role)) {
    return NextResponse.json({ error: "This account cannot use this portal" }, { status: 403 });
  }
  await createSession(user.rows[0].id);
  return NextResponse.json({ ok: true, role: user.rows[0].role });
}
