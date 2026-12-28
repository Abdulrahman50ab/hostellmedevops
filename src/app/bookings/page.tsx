"use client";

import { useEffect, useState } from "react";

type Booking = { id: number; title: string; status: string };

export default function BookingsPage() {
  const [items, setItems] = useState<Booking[]>([]);
  async function load() {
    const response = await fetch("/api/student?view=bookings");
    const data = await response.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);
  async function cancel(id: number) {
    await fetch("/api/student", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cancel", id }),
    });
    load();
  }
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">My bookings</h1>
        {items.map((item) => (
          <article className="bg-white rounded-xl border p-5" key={item.id}>
            <h3 className="font-semibold">{item.title}</h3>
            <p className="text-gray-600">Status: {item.status}</p>
            {item.status === "pending" ? <button type="button" className="mt-3 h-10 px-4 rounded-md bg-primary text-white" onClick={() => cancel(item.id)}>Cancel</button> : null}
          </article>
        ))}
      </div>
    </div>
  );
}
