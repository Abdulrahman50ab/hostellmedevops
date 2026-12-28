import { query } from "@/lib/db";

export async function listPublicHostels() {
  const result = await query<Record<string, unknown>>(
    `SELECT p.id, p.title, p.area, p.address, p.category, p.gender_policy, p.description, p.rent,
            p.featured_until,
            COALESCE(AVG((r.cleanliness + r.food + r.security + r.management) / 4.0), 0) AS rating,
            COUNT(r.id) AS review_count,
            COALESCE(string_agg(DISTINCT a.name, ', '), '') AS amenities
     FROM properties p
     LEFT JOIN stays s ON s.property_id = p.id
     LEFT JOIN reviews r ON r.stay_id = s.id AND r.moderation_status = 'published'
     LEFT JOIN property_amenities pa ON pa.property_id = p.id
     LEFT JOIN amenities a ON a.id = pa.amenity_id
     WHERE p.verification_status = 'verified'
       AND p.delisted = FALSE
       AND EXISTS (SELECT 1 FROM badges b WHERE b.property_id = p.id AND b.expires_at > NOW())
     GROUP BY p.id
     ORDER BY p.featured_until DESC NULLS LAST, p.id DESC`
  );
  return result.rows.map((row) => ({
    ...row,
    featured: row.featured_until ? new Date(String(row.featured_until)).getTime() > Date.now() : false,
  }));
}
