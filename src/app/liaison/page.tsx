"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardNav } from "@/components/DashboardNav";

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
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <DashboardNav role="liaison" title="Housing demand" subtitle="Record campus demand for the platform team." />
        <form className="rounded-xl border bg-white p-6 space-y-3" onSubmit={submit}>
          <input name="count" type="number" defaultValue="30" className="flex h-10 w-full rounded-md border px-3 text-sm" />
          <textarea name="notes" defaultValue="Demand near Riphah for the next intake." className="w-full rounded-md border px-3 py-2 text-sm" />
          <button type="submit" className="h-10 rounded-md bg-primary px-4 text-white">Save demand report</button>
        </form>
        <div className="mt-4 space-y-3">
          {items.map((item) => <p className="rounded-xl border bg-white p-4 text-sm" key={item.id}>{item.demand_count}: {item.notes}</p>)}
        </div>
      </div>
    </div>
  );
}
