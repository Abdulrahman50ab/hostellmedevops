"use client";

import { useEffect, useState } from "react";
import { DashboardNav } from "@/components/DashboardNav";

export default function LiaisonReportsPage() {
  const [demand, setDemand] = useState(0);
  const [safety, setSafety] = useState(0);
  useEffect(() => {
    fetch("/api/staff?view=demand").then((response) => response.json()).then((data) => setDemand((data.items || []).length));
    fetch("/api/staff?view=safety").then((response) => response.json()).then((data) => setSafety((data.items || []).length));
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <DashboardNav role="liaison" title="Reports" subtitle="Summary of demand and safety submissions." />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="rounded-xl border bg-white p-6">
            <p className="text-sm text-gray-500">Housing demand reports</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">{demand}</p>
          </section>
          <section className="rounded-xl border bg-white p-6">
            <p className="text-sm text-gray-500">Safety reports</p>
            <p className="text-2xl font-bold text-gray-900 mt-2">{safety}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
