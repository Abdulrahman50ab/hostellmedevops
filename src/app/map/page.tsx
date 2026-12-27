"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StudentNav } from "@/components/Shell";

type Hostel = {
  id: number;
  title: string;
  area: string;
  distance_m: number;
  walk_min: number;
  drive_min: number;
};

export default function MapPage() {
  const [hostels, setHostels] = useState<Hostel[]>([]);
  useEffect(() => {
    fetch("/api/hostels").then((response) => response.json()).then((data) => setHostels(data.hostels || []));
  }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Campus distance</h1>
      <p className="lead">Pins use campus coordinates and Haversine distance. Walking and driving times are estimated.</p>
      {hostels.map((hostel) => (
        <article className="card" key={hostel.id}>
          <h3>{hostel.title}</h3>
          <p>{hostel.area}</p>
          <p>{hostel.distance_m} m from campus · {hostel.walk_min} min walk · {hostel.drive_min} min drive</p>
          <Link className="button" href={`/hostels/${hostel.id}`}>Open listing</Link>
        </article>
      ))}
      <StudentNav />
    </main>
  );
}
