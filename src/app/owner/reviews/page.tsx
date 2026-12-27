"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

type Review = { id: number; title: string; comment: string; owner_reply: string | null };

export default function OwnerReviewsPage() {
  const [items, setItems] = useState<Review[]>([]);
  async function load() {
    const response = await fetch("/api/owner?view=reviews");
    const data = await response.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);
  async function reply(id: number) {
    await fetch("/api/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reply", id, reply: "Thank you for staying with us." }),
    });
    load();
  }
  return (
    <main className="wrap">
      <p className="brand">HostellMe Owner</p>
      <h1>Reviews</h1>
      <StaffNav role="owner" />
      {items.map((item) => (
        <article className="card" key={item.id}>
          <h3>{item.title}</h3>
          <p>{item.comment}</p>
          <p className="muted">{item.owner_reply || "No reply yet"}</p>
          <button type="button" onClick={() => reply(item.id)}>Reply</button>
        </article>
      ))}
    </main>
  );
}
