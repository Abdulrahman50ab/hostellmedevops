import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { distanceMeters, monthlyTotal, travelMinutes } from "@/lib/rules";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const result = await query<Record<string, unknown>>(
    `SELECT p.*, u.name AS university_name, u.lat AS uni_lat, u.lng AS uni_lng, owner.phone AS owner_phone, owner.name AS owner_name
     FROM properties p
     JOIN users owner ON owner.id = p.owner_id
     LEFT JOIN universities u ON u.id = p.university_id
     WHERE p.id = $1
       AND p.verification_status = 'verified'
       AND p.delisted = FALSE
       AND EXISTS (SELECT 1 FROM badges b WHERE b.property_id = p.id AND b.expires_at > NOW())`,
    [id]
  );
  const hostel = result.rows[0];
  if (!hostel) return NextResponse.json({ error: "Listing is not public" }, { status: 404 });
  const rooms = await query("SELECT * FROM rooms WHERE property_id = $1", [id]);
  const amenities = await query(
    `SELECT a.name FROM property_amenities pa JOIN amenities a ON a.id = pa.amenity_id WHERE pa.property_id = $1`,
    [id]
  );
  const reviews = await query(
    `SELECT reviews.* FROM reviews JOIN stays ON stays.id = reviews.stay_id
     WHERE stays.property_id = $1 AND reviews.moderation_status = 'published'`,
    [id]
  );
  const meters = distanceMeters(Number(hostel.lat), Number(hostel.lng), Number(hostel.uni_lat), Number(hostel.uni_lng));
  return NextResponse.json({
    hostel: {
      ...hostel,
      monthly_total: monthlyTotal(Number(hostel.rent), Number(hostel.electricity_amount), Number(hostel.meal_charge)),
      distance_m: meters,
      walk_min: travelMinutes(meters, "walk"),
      drive_min: travelMinutes(meters, "drive"),
    },
    rooms: rooms.rows,
    amenities: amenities.rows,
    reviews: reviews.rows,
  });
}
