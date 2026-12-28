import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { distanceMeters, monthlyTotal, travelMinutes } from "@/lib/rules";

function genderMatches(policy: string, gender: string) {
  if (!gender) return true;
  const value = gender.toLowerCase();
  if (value === "boys" || value === "male only") return policy === "Male only";
  if (value === "girls" || value === "female only") return policy === "Female only";
  if (value === "mixed") return policy.toLowerCase().includes("mixed");
  return policy === gender;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const area = url.searchParams.get("area") || "";
  const university = url.searchParams.get("university") || "";
  const gender = url.searchParams.get("gender") || "";
  const category = url.searchParams.get("category") || url.searchParams.get("property_type") || "";
  const maxRent = Number(url.searchParams.get("budget") || url.searchParams.get("max") || 0);
  const minRent = Number(url.searchParams.get("min") || 0);
  const minRating = Number(url.searchParams.get("rating") || 0);
  const meals = url.searchParams.get("meals") === "1";
  const ac = url.searchParams.get("ac") === "1";
  const wifi = url.searchParams.get("wifi") === "1";
  const amenity = url.searchParams.get("amenity") || "";
  const q = (url.searchParams.get("q") || "").toLowerCase();
  const sort = url.searchParams.get("sort") || "featured";

  const result = await query<Record<string, unknown>>(
    `SELECT p.*, u.name AS university_name, u.lat AS uni_lat, u.lng AS uni_lng,
            COALESCE(AVG((r.cleanliness + r.food + r.security + r.management) / 4.0), 0) AS rating,
            COUNT(r.id) AS review_count,
            COALESCE(string_agg(DISTINCT a.name, ', '), '') AS amenities
     FROM properties p
     LEFT JOIN universities u ON u.id = p.university_id
     LEFT JOIN stays s ON s.property_id = p.id
     LEFT JOIN reviews r ON r.stay_id = s.id AND r.moderation_status = 'published'
     LEFT JOIN property_amenities pa ON pa.property_id = p.id
     LEFT JOIN amenities a ON a.id = pa.amenity_id
     WHERE p.verification_status = 'verified'
       AND p.delisted = FALSE
       AND EXISTS (
         SELECT 1 FROM badges b
         WHERE b.property_id = p.id AND b.expires_at > NOW()
       )
     GROUP BY p.id, u.name, u.lat, u.lng`
  );

  let rows = result.rows.filter((row) => {
    if (area && row.area !== area) return false;
    if (university && row.university_name !== university) return false;
    if (!genderMatches(String(row.gender_policy), gender)) return false;
    if (category && row.category !== category) return false;
    if (maxRent && Number(row.rent) > maxRent) return false;
    if (minRent && Number(row.rent) < minRent) return false;
    if (minRating && Number(row.rating) < minRating) return false;
    const amenities = String(row.amenities);
    if (meals && !amenities.includes("Meals")) return false;
    if (ac && !amenities.includes("AC")) return false;
    if (wifi && !amenities.includes("Wi-Fi")) return false;
    if (amenity && !amenities.toLowerCase().includes(amenity.toLowerCase())) return false;
    if (q && !`${row.title} ${row.area} ${row.description}`.toLowerCase().includes(q)) return false;
    if (row.gender_policy === "Female only" && !row.female_warden) return false;
    return true;
  });

  rows = rows.map((row) => {
    const meters = distanceMeters(Number(row.lat), Number(row.lng), Number(row.uni_lat), Number(row.uni_lng));
    return {
      ...row,
      monthly_total: monthlyTotal(Number(row.rent), Number(row.electricity_amount), Number(row.meal_charge)),
      distance_m: meters,
      walk_min: travelMinutes(meters, "walk"),
      drive_min: travelMinutes(meters, "drive"),
      featured: row.featured_until ? new Date(String(row.featured_until)).getTime() > Date.now() : false,
    };
  });

  rows.sort((a, b) => {
    if (sort === "rent") return Number(a.rent) - Number(b.rent);
    if (sort === "rent_desc") return Number(b.rent) - Number(a.rent);
    if (sort === "rating") return Number(b.rating) - Number(a.rating);
    if (sort === "distance") return Number(a.distance_m) - Number(b.distance_m);
    return Number(b.featured) - Number(a.featured) || Number(a.distance_m) - Number(b.distance_m);
  });

  return NextResponse.json({ count: rows.length, hostels: rows });
}
