"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

type Booking = { id: number; title: string; student_name: string; status: string };

export default function OwnerBookingsPage() {
  const [items, setItems] = useState<Booking[]>([]);
  async function load() {
    const response = await fetch("/api/owner?view=bookings");
    const data = await response.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);
  async function update(id: number, status: string) {
    await fetch("/api/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "booking", id, status }),
    });
    load();
  }
  return (
    <main className="wrap">
      <p className="brand">HostellMe Owner</p>
      <h1>Booking requests</h1>
      <StaffNav role="owner" />
      {items.map((item) => (
        <article className="card" key={item.id}>
          <h3>{item.title}</h3>
          <p>{item.student_name} · {item.status}</p>
          <div className="row">
            <button type="button" onClick={() => update(item.id, "approved")}>Approve</button>
            <button className="secondary" type="button" onClick={() => update(item.id, "declined")}>Decline</button>
            <button className="secondary" type="button" onClick={() => update(item.id, "waitlisted")}>Waitlist</button>
          </div>
        </article>
      ))}
    </main>
  );
}
