"use client";

import { useEffect, useState } from "react";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";

export default function OwnerSubscriptionPage() {
  const [data, setData] = useState<{ subscription?: { plan: string; status: string }; payments?: Array<{ receipt_no: string; provider: string; amount: number }> }>({});
  const [receipt, setReceipt] = useState("");
  async function load() {
    const response = await fetch("/api/owner?view=subscription");
    setData(await response.json());
  }
  useEffect(() => { load(); }, []);
  async function pay(provider: string) {
    const response = await fetch("/api/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "pay", provider }),
    });
    const result = await response.json();
    setReceipt(result.receipt || result.error);
    load();
  }
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="owner" title="Premium" subtitle="Boost verified listings and keep the owner plan active." />
        <section className="rounded-xl border bg-white p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Premium Badge</h2>
              <p className="text-gray-600 mt-2">Premium is PKR 1,000 per month and features verified listings.</p>
            </div>
            <StatusPill status={`${data.subscription?.plan || "basic"} · ${data.subscription?.status || "inactive"}`} />
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="h-10 rounded-md bg-primary px-4 text-white" onClick={() => pay("jazzcash")}>Pay with JazzCash</button>
            <button type="button" className="secondary h-10 rounded-md px-4" onClick={() => pay("easypaisa")}>Pay with EasyPaisa</button>
          </div>
          {receipt ? <p className="mt-4 text-sm text-gray-700">Receipt: {receipt}</p> : null}
        </section>
        <div className="mt-6 space-y-3">
          {(data.payments || []).map((payment) => (
            <p className="rounded-xl border bg-white p-4 text-sm text-gray-700" key={payment.receipt_no}>
              {payment.provider} · Rs {payment.amount} · {payment.receipt_no}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
