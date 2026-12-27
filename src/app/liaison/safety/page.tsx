"use client";

import { FormEvent, useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

export default function LiaisonSafetyPage() {
  const [items, setItems] = useState<Array<{ id: number; score: number; note: string }>>([]);
  async function load() {
    const response = await fetch("/api/staff?view=safety");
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
      body: JSON.stringify({ action: "safety", universityId: 1, propertyId: 1, score: Number(form.get("score")), note: form.get("note") }),
    });
    load();
  }
  return (
    <main className="wrap">
      <p className="brand">HostellMe Liaison</p>
      <h1>Safety scores</h1>
      <StaffNav role="liaison" />
      <form className="card" onSubmit={submit}>
        <input name="score" type="number" defaultValue="88" />
        <textarea name="note" defaultValue="Campus liaison safety visit." />
        <button type="submit">Save safety report</button>
      </form>
      {items.map((item) => <p className="card" key={item.id}>{item.score}: {item.note}</p>)}
    </main>
  );
}
