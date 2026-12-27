import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/db";
import { cnicValid } from "@/lib/rules";
import { createSession } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const role = body.role === "owner" ? "owner" : "student";
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const password = String(body.password || "");
  const cnic = String(body.cnic || "").trim();
  if (!name || !email || password.length < 8) {
    return NextResponse.json({ error: "Name, email, and an 8 character password are required" }, { status: 400 });
  }
  if (role === "owner" && !cnicValid(cnic)) {
    return NextResponse.json({ error: "Owner CNIC must look like 35202-1234567-1" }, { status: 400 });
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    const inserted = await query<{ id: number }>(
      "INSERT INTO users (role, name, phone, email, password_hash, cnic) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id",
      [role, name, phone || null, email, hash, role === "owner" ? cnic : null]
    );
    if (role === "owner") {
      await query(
        "INSERT INTO subscriptions (owner_id, plan, status, trial_ends_at, period_ends_at) VALUES ($1, 'premium', 'active', NOW() + INTERVAL '90 days', NOW() + INTERVAL '90 days')",
        [inserted.rows[0].id]
      );
    }
    await createSession(inserted.rows[0].id);
    return NextResponse.json({ ok: true, role });
  } catch {
    return NextResponse.json({ error: "Email is already registered" }, { status: 409 });
  }
}
