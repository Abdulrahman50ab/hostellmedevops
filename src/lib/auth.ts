import { cookies } from "next/headers";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { query } from "./db";

export type SessionUser = {
  id: number;
  role: string;
  name: string;
  phone: string | null;
  email: string | null;
  status: string;
};

export async function createSession(userId: number) {
  const token = randomBytes(24).toString("hex");
  await query("INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, NOW() + INTERVAL '7 days')", [token, userId]);
  const jar = await cookies();
  jar.set("hostellme_session", token, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
}

export async function clearSession() {
  const jar = await cookies();
  const token = jar.get("hostellme_session")?.value;
  if (token) await query("DELETE FROM sessions WHERE token = $1", [token]);
  jar.delete("hostellme_session");
}

export async function currentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get("hostellme_session")?.value;
  if (!token) return null;
  const result = await query<SessionUser>(
    `SELECT users.id, users.role, users.name, users.phone, users.email, users.status
     FROM sessions JOIN users ON users.id = sessions.user_id
     WHERE sessions.token = $1 AND sessions.expires_at > NOW()`,
    [token]
  );
  const user = result.rows[0] ?? null;
  if (!user || user.status !== "active") return null;
  return user;
}

export async function requireUser(roles?: string[]) {
  const user = await currentUser();
  if (!user) return null;
  if (roles && !roles.includes(user.role)) return null;
  return user;
}

export async function verifyPassword(password: string, hash: string | null) {
  if (!hash) return false;
  return bcrypt.compare(password, hash);
}

export function portalAllows(role: string) {
  const portal = process.env.PORTAL || "all";
  if (portal === "all") return true;
  if (portal === "student") return role === "student";
  if (portal === "owner") return role === "owner";
  if (portal === "staff") return ["auditor", "admin", "liaison"].includes(role);
  return true;
}
