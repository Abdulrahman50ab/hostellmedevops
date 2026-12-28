"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Campus distance</h1>
        <p className="text-gray-600">Pins use campus coordinates and Haversine distance.</p>
        {hostels.map((hostel) => (
          <article className="bg-white rounded-xl border p-5" key={hostel.id}>
            <h3 className="font-semibold">{hostel.title}</h3>
            <p className="text-gray-600">{hostel.area}</p>
            <p>{hostel.distance_m} m from campus · {hostel.walk_min} min walk · {hostel.drive_min} min drive</p>
            <Link className="inline-flex mt-3 h-10 items-center rounded-md px-4 bg-primary text-white" href={`/hostel/${hostel.id}`}>Open listing</Link>
          </article>
        ))}
      </div>
    </div>
  );
}
