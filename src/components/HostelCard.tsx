import Link from "next/link";

type Hostel = {
  id: number;
  title: string;
  area: string;
  category: string;
  gender_policy: string;
  description: string;
  rent: number;
  featured?: boolean;
  rating?: number;
  amenities?: string;
};

export function HostelCard({ hostel }: { hostel: Hostel }) {
  return (
    <Link href={`/hostels/${hostel.id}`} className="card" style={{ display: "block" }}>
      <div className="row">
        {hostel.featured ? <span className="badge">Featured</span> : null}
        <span className="badge">Verified</span>
        <span className="muted">{Number(hostel.rating || 0).toFixed(1)}</span>
      </div>
      <h3>{hostel.title}</h3>
      <p className="muted">{hostel.gender_policy} · {hostel.area} · {hostel.category}</p>
      <p>{hostel.description}</p>
      <p className="muted">{hostel.amenities}</p>
      <p className="rent">PKR {hostel.rent} / month</p>
    </Link>
  );
}
