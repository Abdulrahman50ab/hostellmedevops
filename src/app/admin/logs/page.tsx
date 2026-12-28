"use client";

import { useEffect, useState } from "react";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";

export default function AdminLogsPage() {
  const [items, setItems] = useState<Array<{ id: number; action: string; detail: string }>>([]);
  const [subscriptions, setSubscriptions] = useState<Array<{ id: number; plan: string; status: string }>>([]);
  useEffect(() => {
    fetch("/api/staff?view=logs").then((response) => response.json()).then((data) => setItems(data.items || []));
    fetch("/api/staff?view=subscriptions").then((response) => response.json()).then((data) => setSubscriptions(data.items || []));
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="admin" title="Activity logs" subtitle="Track verification decisions, subscriptions, and admin actions." />
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Subscriptions</h2>
        <div className="space-y-3 mb-8">
          {subscriptions.map((item) => (
            <div className="rounded-xl border bg-white p-4 flex items-center justify-between" key={item.id}>
              <p className="font-medium text-gray-900">{item.plan}</p>
              <StatusPill status={item.status} />
            </div>
          ))}
        </div>
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Recent activity</h2>
        <div className="space-y-3">
          {items.map((item) => (
            <p className="rounded-xl border bg-white p-4 text-sm text-gray-700" key={item.id}>{item.action}: {item.detail}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
