"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "@/components/DashboardNav";

export default function OwnerAnalyticsPage() {
  const [items, setItems] = useState<Array<{ title: string; inquiries: number }>>([]);
  useEffect(() => {
    fetch("/api/owner?view=analytics").then((response) => response.json()).then((data) => setItems(data.items || []));
  }, []);
  const total = items.reduce((sum, item) => sum + Number(item.inquiries || 0), 0);
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="owner" title="Analytics" subtitle="See which listings are getting student inquiries." />
        <div className="rounded-lg border bg-white p-4 mb-6">
          <p className="text-sm text-gray-500">Total leads</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{total}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <article className="rounded-xl border bg-white p-5" key={item.title}>
              <h3 className="font-semibold text-gray-900">{item.title}</h3>
              <p className="text-sm text-gray-600 mt-2">{item.inquiries} inquiries</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
