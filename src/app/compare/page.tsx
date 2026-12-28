"use client";

import { useEffect, useState } from "react";

type Hostel = { id: number; title: string; rent: number; monthly_total: number; area: string; gender_policy: string };

export default function ComparePage() {
  const [hostels, setHostels] = useState<Hostel[]>([]);
  useEffect(() => {
    fetch("/api/hostels").then((response) => response.json()).then((data) => setHostels((data.hostels || []).slice(0, 3)));
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Compare</h1>
        {hostels.map((hostel) => (
          <article className="bg-white rounded-xl border p-5" key={hostel.id}>
            <h3 className="font-semibold">{hostel.title}</h3>
            <p className="text-gray-600">{hostel.area} · {hostel.gender_policy}</p>
            <p>Rent Rs {hostel.rent}</p>
            <p className="text-primary font-semibold">Monthly total Rs {hostel.monthly_total}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
