"use client";

import { FormEvent, useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

export default function LiaisonPage() {
  const [items, setItems] = useState<Array<{ id: number; demand_count: number; notes: string }>>([]);
  async function load() {
    const response = await fetch("/api/staff?view=demand");
    const data = await response.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "demand", universityId: 1, count: Number(form.get("count")), notes: form.get("notes") }),
    });
    load();
  }
  return (
    <main className="wrap">
      <p className="brand">HostellMe Liaison</p>
      <h1>Housing demand</h1>
      <StaffNav role="liaison" />
      <form className="card" onSubmit={submit}>
        <input name="count" type="number" defaultValue="30" />
        <textarea name="notes" defaultValue="Demand near Riphah for the next intake." />
        <button type="submit">Save demand report</button>
      </form>
      {items.map((item) => <p className="card" key={item.id}>{item.demand_count}: {item.notes}</p>)}
    </main>
  );
}
