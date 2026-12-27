"use client";

import { useEffect, useState } from "react";
import { StudentNav } from "@/components/Shell";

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
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>My bookings</h1>
      {items.map((item) => (
        <article className="card" key={item.id}>
          <h3>{item.title}</h3>
          <p>Status: {item.status}</p>
          {item.status === "pending" ? <button type="button" onClick={() => cancel(item.id)}>Cancel</button> : null}
        </article>
      ))}
      <StudentNav />
    </main>
  );
}
