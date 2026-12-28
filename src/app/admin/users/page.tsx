"use client";

import { useEffect, useState } from "react";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";

type User = { id: number; name: string; role: string; status: string; email?: string | null };

export default function AdminUsersPage() {
  const [items, setItems] = useState<User[]>([]);
  async function load() {
    const response = await fetch("/api/staff?view=users");
    const data = await response.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);
  async function suspend(userId: number) {
    await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "suspend", userId }),
    });
    load();
  }
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="admin" title="User Management" subtitle="Review student, owner, and staff accounts." />
        <div className="space-y-3">
          {items.map((item) => (
            <article className="rounded-xl border bg-white p-4 flex items-center justify-between gap-4" key={item.id}>
              <div>
                <h3 className="font-semibold text-gray-900">{item.name}</h3>
                <p className="text-sm text-gray-600">{item.role}{item.email ? ` · ${item.email}` : ""}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusPill status={item.status} />
                <button type="button" className="secondary h-10 rounded-md px-4" onClick={() => suspend(item.id)}>Suspend</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
