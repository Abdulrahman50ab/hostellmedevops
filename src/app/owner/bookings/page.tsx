"use client";

import { useEffect, useState } from "react";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";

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
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="owner" title="Bookings" subtitle="Student requests waiting for your decision." />
        <div className="space-y-4">
          {items.length === 0 ? <p className="rounded-xl border bg-white p-6 text-gray-600">No booking requests yet.</p> : null}
          {items.map((item) => (
            <article className="rounded-xl border bg-white p-5" key={item.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{item.student_name}</p>
                </div>
                <StatusPill status={item.status} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="h-10 rounded-md bg-primary px-4 text-white" onClick={() => update(item.id, "approved")}>Approve</button>
                <button type="button" className="secondary h-10 rounded-md px-4" onClick={() => update(item.id, "declined")}>Decline</button>
                <button type="button" className="secondary h-10 rounded-md px-4" onClick={() => update(item.id, "waitlisted")}>Waitlist</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
