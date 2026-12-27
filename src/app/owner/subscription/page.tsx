"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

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
    <main className="wrap">
      <p className="brand">HostellMe Owner</p>
      <h1>Subscription</h1>
      <StaffNav role="owner" />
      <section className="card">
        <p>Basic is free. Premium is PKR 1,000 per month and features verified listings.</p>
        <p>Current plan: {data.subscription?.plan} · {data.subscription?.status}</p>
        <div className="row">
          <button type="button" onClick={() => pay("jazzcash")}>Pay with JazzCash</button>
          <button className="secondary" type="button" onClick={() => pay("easypaisa")}>Pay with EasyPaisa</button>
        </div>
        {receipt ? <p>Receipt: {receipt}</p> : null}
      </section>
      {(data.payments || []).map((payment) => (
        <p className="card" key={payment.receipt_no}>{payment.provider} · PKR {payment.amount} · {payment.receipt_no}</p>
      ))}
    </main>
  );
}
