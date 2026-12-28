import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET(request: Request) {
  const user = await requireUser(["student"]);
  if (!user) return NextResponse.json({ error: "Student login required" }, { status: 401 });
  const view = new URL(request.url).searchParams.get("view") || "saved";

  if (view === "saved") {
    const rows = await query(
      `SELECT p.*, COALESCE(string_agg(DISTINCT a.name, ', '), '') AS amenities
       FROM saved_listings s
       JOIN properties p ON p.id = s.property_id
       LEFT JOIN property_amenities pa ON pa.property_id = p.id
       LEFT JOIN amenities a ON a.id = pa.amenity_id
       WHERE s.student_id = $1 AND p.verification_status = 'verified' AND p.delisted = FALSE
       GROUP BY p.id`,
      [user.id]
    );
    return NextResponse.json({
      items: rows.rows.map((row) => ({
        ...row,
        featured: row.featured_until ? new Date(String(row.featured_until)).getTime() > Date.now() : false,
      })),
    });
  }
  if (view === "bookings") {
    const rows = await query(
      `SELECT i.*, p.title FROM inquiries i JOIN properties p ON p.id = i.property_id WHERE i.student_id = $1 ORDER BY i.id DESC`,
      [user.id]
    );
    return NextResponse.json({ items: rows.rows });
  }
  if (view === "chats") {
    const rows = await query(
      `SELECT c.*, p.title, u.name AS owner_name FROM conversations c
       JOIN properties p ON p.id = c.property_id JOIN users u ON u.id = c.owner_id
       WHERE c.student_id = $1`,
      [user.id]
    );
    return NextResponse.json({ items: rows.rows });
  }
  if (view === "notifications") {
    const rows = await query("SELECT * FROM notifications WHERE user_id = $1 ORDER BY id DESC", [user.id]);
    return NextResponse.json({ items: rows.rows });
  }
  return NextResponse.json({ error: "Unknown view" }, { status: 400 });
}

export async function POST(request: Request) {
  const user = await requireUser(["student"]);
  if (!user) return NextResponse.json({ error: "Student login required" }, { status: 401 });
  const body = await request.json();
  const action = String(body.action || "");

  if (action === "save") {
    await query("INSERT INTO saved_listings (student_id, property_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [user.id, body.propertyId]);
    return NextResponse.json({ ok: true });
  }
  if (action === "inquire") {
    const property = await query<{ owner_id: number; verification_status: string; delisted: boolean }>(
      "SELECT owner_id, verification_status, delisted FROM properties WHERE id = $1",
      [body.propertyId]
    );
    if (!property.rows[0] || property.rows[0].verification_status !== "verified" || property.rows[0].delisted) {
      return NextResponse.json({ error: "Only verified listings can receive inquiries" }, { status: 400 });
    }
    const inquiry = await query<{ id: number }>(
      "INSERT INTO inquiries (student_id, property_id, status) VALUES ($1, $2, 'pending') RETURNING id",
      [user.id, body.propertyId]
    );
    await query(
      "INSERT INTO conversations (student_id, owner_id, property_id) SELECT $1, $2, $3 WHERE NOT EXISTS (SELECT 1 FROM conversations WHERE student_id = $1 AND property_id = $3)",
      [user.id, property.rows[0].owner_id, body.propertyId]
    );
    await query("INSERT INTO notifications (user_id, channel, event, body) VALUES ($1, 'push', 'inquiry', 'New booking inquiry')", [property.rows[0].owner_id]);
    return NextResponse.json({ ok: true, id: inquiry.rows[0].id });
  }
  if (action === "cancel") {
    await query("UPDATE inquiries SET status = 'cancelled' WHERE id = $1 AND student_id = $2", [body.id, user.id]);
    return NextResponse.json({ ok: true });
  }
  if (action === "message") {
    const chat = await query<{ id: number }>("SELECT id FROM conversations WHERE id = $1 AND student_id = $2", [body.conversationId, user.id]);
    if (!chat.rows[0]) return NextResponse.json({ error: "Chat not found" }, { status: 404 });
    await query("INSERT INTO messages (conversation_id, sender_id, body) VALUES ($1, $2, $3)", [body.conversationId, user.id, String(body.body || "")]);
    return NextResponse.json({ ok: true });
  }
  if (action === "review") {
    const stay = await query("SELECT id FROM stays WHERE student_id = $1 AND property_id = $2", [user.id, body.propertyId]);
    if (!stay.rows[0]) return NextResponse.json({ error: "Reviews are allowed only after a verified stay" }, { status: 403 });
    await query(
      "INSERT INTO reviews (stay_id, cleanliness, food, security, management, comment) VALUES ($1,$2,$3,$4,$5,$6)",
      [stay.rows[0].id, body.cleanliness, body.food, body.security, body.management, body.comment]
    );
    return NextResponse.json({ ok: true });
  }
  if (action === "report") {
    await query("INSERT INTO listing_reports (property_id, reporter_id, reason) VALUES ($1, $2, $3)", [body.propertyId, user.id, body.reason]);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
