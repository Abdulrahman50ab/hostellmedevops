"use client";

import { useEffect, useState } from "react";
import { StudentNav } from "@/components/Shell";

type Hostel = { id: number; title: string; rent: number; monthly_total: number; area: string; gender_policy: string };

export default function ComparePage() {
  const [hostels, setHostels] = useState<Hostel[]>([]);
  useEffect(() => {
    fetch("/api/hostels").then((response) => response.json()).then((data) => setHostels((data.hostels || []).slice(0, 3)));
  }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Compare</h1>
      {hostels.map((hostel) => (
        <article className="card" key={hostel.id}>
          <h3>{hostel.title}</h3>
          <p>{hostel.area} · {hostel.gender_policy}</p>
          <p>Rent PKR {hostel.rent}</p>
          <p className="rent">Monthly total PKR {hostel.monthly_total}</p>
        </article>
      ))}
      <StudentNav />
    </main>
  );
}
