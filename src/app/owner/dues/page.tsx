"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "@/components/DashboardNav";

type Tenant = { id: number; student_name: string; amount_due: number; amount_paid: number };

export default function OwnerDuesPage() {
  const [items, setItems] = useState<Tenant[]>([]);
  async function load() {
    const response = await fetch("/api/owner?view=dues");
    const data = await response.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);
  async function save(id: number, amountPaid: number) {
    await fetch("/api/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "dues", id, amountPaid }),
    });
    load();
  }
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="owner" title="Tenant dues" subtitle="Track monthly payments from current residents." />
        <div className="space-y-4">
          {items.length === 0 ? <p className="rounded-xl border bg-white p-6 text-gray-600">No tenant dues recorded yet.</p> : null}
          {items.map((item) => (
            <article className="rounded-xl border bg-white p-5" key={item.id}>
              <h3 className="font-semibold text-gray-900">{item.student_name}</h3>
              <p className="text-sm text-gray-600 mt-1">Due Rs {item.amount_due} · Paid Rs {item.amount_paid}</p>
              <button type="button" className="mt-3 h-10 rounded-md bg-primary px-4 text-white" onClick={() => save(item.id, Number(item.amount_due))}>
                Mark full payment
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
