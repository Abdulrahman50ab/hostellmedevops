import Link from "next/link";
import { StudentNav } from "@/components/Shell";
import { HostelCard } from "@/components/HostelCard";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

async function loadHostels() {
  try {
    const result = await query<Record<string, unknown>>(
      `SELECT p.id, p.title, p.area, p.category, p.gender_policy, p.description, p.rent,
              COALESCE(string_agg(DISTINCT a.name, ', '), '') AS amenities
       FROM properties p
       LEFT JOIN property_amenities pa ON pa.property_id = p.id
       LEFT JOIN amenities a ON a.id = pa.amenity_id
       WHERE p.verification_status = 'verified'
         AND p.delisted = FALSE
         AND EXISTS (SELECT 1 FROM badges b WHERE b.property_id = p.id AND b.expires_at > NOW())
       GROUP BY p.id
       ORDER BY p.id`
    );
    return result.rows;
  } catch {
    return [];
  }
}

export default async function StudentHomePage() {
  const hostels = await loadHostels();
  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Verified stay near campus</h1>
      <p className="lead">Only on-site verified hostels in Lahore are shown to students.</p>
      <div className="banner"><span>Welcome. Search Raiwind Road, Johar Town, and Canal Road without agent fees.</span></div>
      <div className="row">
        <Link className="button secondary" href="/search?category=hostel">Hostels</Link>
        <Link className="button secondary" href="/search?category=room">Rooms</Link>
        <Link className="button secondary" href="/search?category=flat">Flats</Link>
        <Link className="button" href="/search">Search</Link>
      </div>
      <h2 style={{ marginTop: 24 }}>Latest verified listings</h2>
      {hostels.length === 0 ? <p className="muted">Listings will appear after the database is ready.</p> : null}
      {hostels.slice(0, 4).map((hostel) => (
        <HostelCard key={Number(hostel.id)} hostel={hostel as never} />
      ))}
      <StudentNav />
    </main>
  );
}
