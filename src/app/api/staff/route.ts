import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { CHECKLIST } from "@/lib/constants";
import { complianceScore, distanceMeters } from "@/lib/rules";

export async function GET(request: Request) {
  const user = await requireUser(["auditor", "admin", "liaison"]);
  if (!user) return NextResponse.json({ error: "Staff login required" }, { status: 401 });
  const view = new URL(request.url).searchParams.get("view") || "dashboard";

  if (view === "audits") {
    const rows = user.role === "auditor"
      ? await query(`SELECT a.*, p.title FROM audits a JOIN properties p ON p.id = a.property_id WHERE a.auditor_id = $1 ORDER BY a.id DESC`, [user.id])
      : await query(`SELECT a.*, p.title FROM audits a JOIN properties p ON p.id = a.property_id ORDER BY a.id DESC`);
    return NextResponse.json({ items: rows.rows });
  }
  if (view === "audit") {
    const id = new URL(request.url).searchParams.get("id");
    const audit = await query(`SELECT a.*, p.title, p.lat, p.lng, p.gender_policy FROM audits a JOIN properties p ON p.id = a.property_id WHERE a.id = $1`, [id]);
    const items = await query("SELECT * FROM audit_items WHERE audit_id = $1 ORDER BY item_no", [id]);
    const photos = await query("SELECT * FROM audit_photos WHERE audit_id = $1", [id]);
    return NextResponse.json({ audit: audit.rows[0], items: items.rows, photos: photos.rows });
  }
  if (user.role === "liaison" || view.startsWith("liaison")) {
    if (view === "safety") return NextResponse.json({ items: (await query("SELECT * FROM safety_reports ORDER BY id DESC")).rows });
    if (view === "demand") return NextResponse.json({ items: (await query("SELECT * FROM housing_demand ORDER BY id DESC")).rows });
  }
  if (user.role !== "admin" && user.role !== "liaison") return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  if (view === "users") return NextResponse.json({ items: (await query("SELECT id, role, name, email, phone, status FROM users ORDER BY id")).rows });
  if (view === "listings") return NextResponse.json({ items: (await query("SELECT id, title, verification_status, delisted, gender_policy FROM properties ORDER BY id")).rows });
  if (view === "documents") return NextResponse.json({ items: (await query("SELECT * FROM owner_documents ORDER BY id DESC")).rows });
  if (view === "reports") return NextResponse.json({ items: (await query("SELECT * FROM listing_reports ORDER BY id DESC")).rows });
  if (view === "reviews") return NextResponse.json({ items: (await query("SELECT * FROM reviews ORDER BY id DESC")).rows });
  if (view === "subscriptions") return NextResponse.json({ items: (await query("SELECT * FROM subscriptions ORDER BY id")).rows });
  if (view === "logs") return NextResponse.json({ items: (await query("SELECT * FROM activity_logs ORDER BY id DESC LIMIT 50")).rows });
  if (view === "pending") return NextResponse.json({ items: (await query("SELECT id, title, verification_status FROM properties WHERE verification_status = 'pending'")).rows });
  return NextResponse.json({ items: [] });
}

export async function POST(request: Request) {
  const user = await requireUser(["auditor", "admin", "liaison"]);
  if (!user) return NextResponse.json({ error: "Staff login required" }, { status: 401 });
  const body = await request.json();
  const action = String(body.action || "");

  if (action === "assign" && user.role === "admin") {
    const audit = await query<{ id: number }>(
      "INSERT INTO audits (property_id, auditor_id, status) VALUES ($1, $2, 'assigned') RETURNING id",
      [body.propertyId, body.auditorId]
    );
    for (let index = 0; index < CHECKLIST.length; index += 1) {
      await query("INSERT INTO audit_items (audit_id, item_no, label) VALUES ($1,$2,$3)", [audit.rows[0].id, index + 1, CHECKLIST[index]]);
    }
    await query("UPDATE properties SET verification_status = 'audit' WHERE id = $1", [body.propertyId]);
    await query("INSERT INTO activity_logs (actor_id, action, detail) VALUES ($1, 'assign_audit', $2)", [user.id, `Property ${body.propertyId}`]);
    return NextResponse.json({ ok: true, id: audit.rows[0].id });
  }

  if (action === "checkin" && user.role === "auditor") {
    const audit = await query<{ lat: number; lng: number }>(
      `SELECT p.lat, p.lng FROM audits a JOIN properties p ON p.id = a.property_id WHERE a.id = $1 AND a.auditor_id = $2`,
      [body.auditId, user.id]
    );
    const distance = distanceMeters(Number(body.lat), Number(body.lng), Number(audit.rows[0].lat), Number(audit.rows[0].lng));
    if (distance > 50) return NextResponse.json({ error: `Check-in must be within 50 m. Current distance is ${distance} m.` }, { status: 400 });
    await query("UPDATE audits SET checkin_lat = $1, checkin_lng = $2, checkin_at = NOW(), status = 'checked_in' WHERE id = $3", [body.lat, body.lng, body.auditId]);
    return NextResponse.json({ ok: true, distance });
  }

  if (action === "checklist" && user.role === "auditor") {
    await query("UPDATE audit_items SET result = $1, note = $2 WHERE id = $3 AND audit_id = $4", [body.result, body.note || "", body.itemId, body.auditId]);
    return NextResponse.json({ ok: true });
  }

  if (action === "photo" && user.role === "auditor") {
    const audit = await query<{ lat: number; lng: number; checkin_at: string | null }>(
      `SELECT p.lat, p.lng, a.checkin_at FROM audits a JOIN properties p ON p.id = a.property_id WHERE a.id = $1 AND a.auditor_id = $2`,
      [body.auditId, user.id]
    );
    if (!audit.rows[0]?.checkin_at) return NextResponse.json({ error: "Check in before capturing photos" }, { status: 400 });
    const distance = distanceMeters(Number(body.lat), Number(body.lng), Number(audit.rows[0].lat), Number(audit.rows[0].lng));
    if (distance > 50) return NextResponse.json({ error: "Photo GPS must be within 50 m of the property" }, { status: 400 });
    await query("INSERT INTO audit_photos (audit_id, file_name, lat, lng, distance_m) VALUES ($1,$2,$3,$4,$5)", [body.auditId, body.fileName || "live.jpg", body.lat, body.lng, distance]);
    return NextResponse.json({ ok: true, distance });
  }

  if (action === "submit" && user.role === "auditor") {
    const items = await query<{ result: string; label: string }>("SELECT result, label FROM audit_items WHERE audit_id = $1", [body.auditId]);
    const passed = items.rows.filter((item) => item.result === "pass").length;
    const safety = items.rows.some((item) => item.result === "fail" && /fire|exit|electrical|warden/i.test(item.label));
    const score = complianceScore(passed, items.rows.length);
    await query(
      "UPDATE audits SET owner_signature = $1, compliance_score = $2, safety_violation = $3, status = 'submitted' WHERE id = $4 AND auditor_id = $5",
      [body.signature || "", score, safety, body.auditId, user.id]
    );
    return NextResponse.json({ ok: true, score, safety });
  }

  if (action === "decide" && user.role === "admin") {
    const audit = await query<{ property_id: number; compliance_score: number; safety_violation: boolean; status: string }>(
      "SELECT property_id, compliance_score, safety_violation, status FROM audits WHERE id = $1",
      [body.auditId]
    );
    const row = audit.rows[0];
    const approve = body.decision === "approved" && row.compliance_score >= 85 && !row.safety_violation;
    await query("UPDATE audits SET decision = $1, decision_reason = $2, decided_at = NOW(), status = 'closed' WHERE id = $3", [
      approve ? "approved" : "rejected",
      body.reason || "",
      body.auditId,
    ]);
    if (approve) {
      const property = await query<{ gender_policy: string; female_warden: boolean }>("SELECT gender_policy, female_warden FROM properties WHERE id = $1", [row.property_id]);
      if (property.rows[0].gender_policy === "Female only" && !property.rows[0].female_warden) {
        return NextResponse.json({ error: "Female-only listing needs female warden supervision" }, { status: 400 });
      }
      await query("UPDATE properties SET verification_status = 'verified' WHERE id = $1", [row.property_id]);
      await query("INSERT INTO badges (property_id, audit_id, expires_at) VALUES ($1,$2, NOW() + INTERVAL '180 days')", [row.property_id, body.auditId]);
    } else {
      await query("UPDATE properties SET verification_status = 'rejected' WHERE id = $1", [row.property_id]);
    }
    await query("INSERT INTO activity_logs (actor_id, action, detail) VALUES ($1, 'audit_decision', $2)", [user.id, `${body.auditId}:${approve ? "approved" : "rejected"}`]);
    return NextResponse.json({ ok: true, approved: approve });
  }

  if (action === "suspend" && user.role === "admin") {
    await query("UPDATE users SET status = 'suspended' WHERE id = $1", [body.userId]);
    await query("INSERT INTO activity_logs (actor_id, action, detail) VALUES ($1, 'suspend_user', $2)", [user.id, String(body.userId)]);
    return NextResponse.json({ ok: true });
  }
  if (action === "delist" && user.role === "admin") {
    await query("UPDATE properties SET delisted = TRUE WHERE id = $1", [body.propertyId]);
    return NextResponse.json({ ok: true });
  }
  if (action === "moderate" && user.role === "admin") {
    await query("UPDATE reviews SET moderation_status = $1 WHERE id = $2", [body.status, body.id]);
    return NextResponse.json({ ok: true });
  }
  if (action === "document" && user.role === "admin") {
    await query("UPDATE owner_documents SET status = $1 WHERE id = $2", [body.status, body.id]);
    return NextResponse.json({ ok: true });
  }
  if (action === "demand" && user.role === "liaison") {
    await query("INSERT INTO housing_demand (university_id, demand_count, notes, created_by) VALUES ($1,$2,$3,$4)", [body.universityId, body.count, body.notes, user.id]);
    return NextResponse.json({ ok: true });
  }
  if (action === "safety" && user.role === "liaison") {
    await query("INSERT INTO safety_reports (university_id, property_id, score, note, created_by) VALUES ($1,$2,$3,$4,$5)", [body.universityId, body.propertyId || null, body.score, body.note, user.id]);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
