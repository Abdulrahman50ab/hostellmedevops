"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";

type Audit = { id: number; title: string; status: string };

export default function AuditorPage() {
  const [items, setItems] = useState<Audit[]>([]);
  useEffect(() => {
    fetch("/api/staff?view=audits").then((response) => response.json()).then((data) => setItems(data.items || []));
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="auditor" title="Assigned audits" subtitle="Open a hostel and complete the on-site verification checklist." />
        <div className="space-y-3">
          {items.length === 0 ? <p className="rounded-xl border bg-white p-6 text-gray-600">No audits are assigned yet.</p> : null}
          {items.map((item) => (
            <Link className="rounded-xl border bg-white p-5 flex items-center justify-between" key={item.id} href={`/auditor/${item.id}`}>
              <h3 className="font-semibold text-gray-900">{item.title}</h3>
              <StatusPill status={item.status} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
