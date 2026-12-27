"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

type Audit = { id: number; title: string; status: string; compliance_score: number | null; safety_violation: boolean };

export default function AdminAuditsPage() {
  const [items, setItems] = useState<Audit[]>([]);
  async function load() {
    const response = await fetch("/api/staff?view=audits");
    const data = await response.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);
  async function decide(auditId: number, decision: string) {
    await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "decide", auditId, decision, reason: "Reviewed by admin" }),
    });
    load();
  }
  return (
    <main className="wrap">
      <p className="brand">HostellMe Admin</p>
      <h1>Audit review</h1>
      <StaffNav role="admin" />
      {items.map((item) => (
        <article className="card" key={item.id}>
          <h3>{item.title}</h3>
          <p>{item.status} · score {item.compliance_score ?? "n/a"} · safety violation {String(item.safety_violation)}</p>
          <div className="row">
            <button type="button" onClick={() => decide(item.id, "approved")}>Approve</button>
            <button className="secondary" type="button" onClick={() => decide(item.id, "rejected")}>Reject</button>
          </div>
        </article>
      ))}
    </main>
  );
}
