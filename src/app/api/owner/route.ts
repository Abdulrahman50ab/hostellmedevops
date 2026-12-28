import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";
import { cnicValid } from "@/lib/rules";

export async function GET(request: Request) {
  const user = await requireUser(["owner"]);
  if (!user) return NextResponse.json({ error: "Owner login required" }, { status: 401 });
  const view = new URL(request.url).searchParams.get("view") || "dashboard";

  if (view === "dashboard") {
    const properties = await query(
      `SELECT p.*,
              COUNT(DISTINCT i.id)::int AS leads,
              COUNT(DISTINCT s.student_id)::int AS likes
       FROM properties p
       LEFT JOIN inquiries i ON i.property_id = p.id
       LEFT JOIN saved_listings s ON s.property_id = p.id
       WHERE p.owner_id = $1
       GROUP BY p.id
       ORDER BY p.id DESC`,
      [user.id]
    );
    const inquiries = await query(
      `SELECT COUNT(*)::int AS count FROM inquiries i JOIN properties p ON p.id = i.property_id WHERE p.owner_id = $1`,
      [user.id]
    );
    const subscription = await query("SELECT * FROM subscriptions WHERE owner_id = $1", [user.id]);
    return NextResponse.json({ properties: properties.rows, inquiries: inquiries.rows[0].count, subscription: subscription.rows[0] });
  }
  if (view === "documents") {
    const docs = await query("SELECT * FROM owner_documents WHERE owner_id = $1 ORDER BY id DESC", [user.id]);
    return NextResponse.json({ items: docs.rows });
  }
  if (view === "bookings") {
    const rows = await query(
      `SELECT i.*, p.title, u.name AS student_name FROM inquiries i
       JOIN properties p ON p.id = i.property_id JOIN users u ON u.id = i.student_id
       WHERE p.owner_id = $1 ORDER BY i.id DESC`,
      [user.id]
    );
    return NextResponse.json({ items: rows.rows });
  }
  if (view === "dues") {
    const rows = await query(
      `SELECT t.* FROM tenants t JOIN properties p ON p.id = t.property_id WHERE p.owner_id = $1`,
      [user.id]
    );
    return NextResponse.json({ items: rows.rows });
  }
  if (view === "reviews") {
    const rows = await query(
      `SELECT r.*, p.title FROM reviews r JOIN stays s ON s.id = r.stay_id JOIN properties p ON p.id = s.property_id WHERE p.owner_id = $1`,
      [user.id]
    );
    return NextResponse.json({ items: rows.rows });
  }
  if (view === "analytics") {
    const rows = await query(
      `SELECT p.title, COUNT(i.id)::int AS inquiries FROM properties p
       LEFT JOIN inquiries i ON i.property_id = p.id WHERE p.owner_id = $1 GROUP BY p.id`,
      [user.id]
    );
    return NextResponse.json({ items: rows.rows });
  }
  if (view === "subscription") {
    const subscription = await query("SELECT * FROM subscriptions WHERE owner_id = $1", [user.id]);
    const payments = await query(
      `SELECT pay.* FROM payments pay JOIN subscriptions s ON s.id = pay.subscription_id WHERE s.owner_id = $1 ORDER BY pay.id DESC`,
      [user.id]
    );
    return NextResponse.json({ subscription: subscription.rows[0], payments: payments.rows });
  }
  return NextResponse.json({ error: "Unknown view" }, { status: 400 });
}

export async function POST(request: Request) {
  const user = await requireUser(["owner"]);
  if (!user) return NextResponse.json({ error: "Owner login required" }, { status: 401 });
  const body = await request.json();
  const action = String(body.action || "");

  if (action === "document") {
    const cnic = String(body.cnic || "");
    if (body.docType === "cnic_front" && !cnicValid(cnic)) {
      return NextResponse.json({ error: "CNIC text extraction failed" }, { status: 400 });
    }
    await query(
      "INSERT INTO owner_documents (owner_id, doc_type, file_name, extracted_text, status) VALUES ($1,$2,$3,$4,'screened')",
      [user.id, body.docType, body.fileName || "upload.jpg", cnic || body.fileName || ""]
    );
    return NextResponse.json({ ok: true });
  }
  if (action === "property") {
    const rent = Number(body.rent);
    if (rent <= 0) return NextResponse.json({ error: "Rent must be greater than zero" }, { status: 400 });
    const inserted = await query<{ id: number }>(
      `INSERT INTO properties (
        owner_id, category, title, description, gender_policy, area, address, university_id, lat, lng,
        rent, electricity_mode, electricity_amount, meal_charge, deposit, female_warden, verification_status
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,'pending') RETURNING id`,
      [
        user.id, body.category, body.title, body.description, body.gender, body.area, body.address, body.universityId || null,
        body.lat || 31.45, body.lng || 74.29, rent, body.electricityMode || "flat", Number(body.electricity || 0),
        Number(body.meals || 0), Number(body.deposit || 0), Boolean(body.femaleWarden),
      ]
    );
    await query("INSERT INTO rooms (property_id, room_type, capacity, occupied) VALUES ($1,$2,$3,0)", [
      inserted.rows[0].id, body.roomType || "double", Number(body.capacity || 2),
    ]);
    return NextResponse.json({ ok: true, id: inserted.rows[0].id });
  }
  if (action === "booking") {
    const allowed = ["approved", "declined", "waitlisted", "cancelled"];
    if (!allowed.includes(body.status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    await query(
      `UPDATE inquiries SET status = $1 WHERE id = $2 AND property_id IN (SELECT id FROM properties WHERE owner_id = $3)`,
      [body.status, body.id, user.id]
    );
    if (body.status === "approved") {
      const inquiry = await query<{ student_id: number; property_id: number }>("SELECT student_id, property_id FROM inquiries WHERE id = $1", [body.id]);
      const room = await query<{ id: number; capacity: number; occupied: number }>("SELECT id, capacity, occupied FROM rooms WHERE property_id = $1 LIMIT 1", [inquiry.rows[0].property_id]);
      if (!room.rows[0] || room.rows[0].occupied >= room.rows[0].capacity) {
        await query("UPDATE inquiries SET status = 'waitlisted' WHERE id = $1", [body.id]);
        return NextResponse.json({ error: "No bed is available, inquiry was waitlisted" }, { status: 409 });
      }
      await query("UPDATE rooms SET occupied = occupied + 1 WHERE id = $1", [room.rows[0].id]);
      await query("INSERT INTO stays (student_id, property_id, inquiry_id) VALUES ($1,$2,$3)", [inquiry.rows[0].student_id, inquiry.rows[0].property_id, body.id]);
    }
    return NextResponse.json({ ok: true });
  }
  if (action === "reply") {
    await query(
      `UPDATE reviews SET owner_reply = $1 WHERE id = $2 AND stay_id IN (
         SELECT s.id FROM stays s JOIN properties p ON p.id = s.property_id WHERE p.owner_id = $3
       )`,
      [body.reply, body.id, user.id]
    );
    return NextResponse.json({ ok: true });
  }
  if (action === "pay") {
    const subscription = await query<{ id: number }>("SELECT id FROM subscriptions WHERE owner_id = $1", [user.id]);
    const receipt = `HM-${Date.now()}`;
    await query(
      "INSERT INTO payments (subscription_id, provider, amount, status, receipt_no) VALUES ($1,$2,1000,'paid',$3)",
      [subscription.rows[0].id, body.provider === "easypaisa" ? "easypaisa" : "jazzcash", receipt]
    );
    await query("UPDATE subscriptions SET plan = 'premium', status = 'active', period_ends_at = NOW() + INTERVAL '30 days' WHERE id = $1", [subscription.rows[0].id]);
    await query("UPDATE properties SET featured_until = NOW() + INTERVAL '30 days' WHERE owner_id = $1 AND verification_status = 'verified'", [user.id]);
    return NextResponse.json({ ok: true, receipt });
  }
  if (action === "message") {
    const chat = await query<{ id: number }>("SELECT id FROM conversations WHERE id = $1 AND owner_id = $2", [body.conversationId, user.id]);
    if (!chat.rows[0]) return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    await query("INSERT INTO messages (conversation_id, sender_id, body) VALUES ($1, $2, $3)", [body.conversationId, user.id, String(body.body || "")]);
    return NextResponse.json({ ok: true });
  }
  if (action === "dues") {
    await query(
      `UPDATE tenants SET amount_paid = $1 WHERE id = $2 AND property_id IN (SELECT id FROM properties WHERE owner_id = $3)`,
      [Number(body.amountPaid), body.id, user.id]
    );
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
