"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "@/components/DashboardNav";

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
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="owner" title="Reviews" subtitle="Reply to verified stay feedback from students." />
        <div className="space-y-4">
          {items.length === 0 ? <p className="rounded-xl border bg-white p-6 text-gray-600">No student reviews yet.</p> : null}
          {items.map((item) => (
            <article className="rounded-xl border bg-white p-5" key={item.id}>
              <h3 className="font-semibold text-gray-900">{item.title}</h3>
              <p className="text-gray-700 mt-2">{item.comment}</p>
              <p className="text-sm text-gray-500 mt-2">{item.owner_reply || "No reply yet"}</p>
              <button type="button" className="mt-3 h-10 rounded-md bg-primary px-4 text-white" onClick={() => reply(item.id)}>Reply</button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
