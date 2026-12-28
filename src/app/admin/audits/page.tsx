"use client";

import { useEffect, useState } from "react";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";

type Audit = { id: number; title: string; status: string; compliance_score: number | null; safety_violation: boolean; decision?: string | null };

export default function AdminAuditsPage() {
  const [items, setItems] = useState<Audit[]>([]);
  const [message, setMessage] = useState("");
  async function load() {
    const response = await fetch("/api/staff?view=audits");
    const data = await response.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);
  async function decide(auditId: number, decision: string) {
    const response = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "decide", auditId, decision, reason: "Reviewed by admin" }),
    });
    const data = await response.json();
    setMessage(data.error || (data.approved ? "Listing verified and published" : "Listing rejected"));
    load();
  }
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="admin" title="Audit review" subtitle="Approve a hostel only after the on-site score and safety checks pass." />
        <div className="space-y-4">
          {items.map((item) => (
            <article className="rounded-xl border bg-white p-5" key={item.id}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">Score {item.compliance_score ?? "n/a"} · safety violation {String(item.safety_violation)}</p>
                </div>
                <StatusPill status={item.decision || item.status} />
              </div>
              {item.status === "submitted" ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="h-10 rounded-md bg-primary px-4 text-white" onClick={() => decide(item.id, "approved")}>Approve</button>
                  <button type="button" className="secondary h-10 rounded-md px-4" onClick={() => decide(item.id, "rejected")}>Reject</button>
                </div>
              ) : (
                <p className="mt-3 text-sm text-gray-500">{item.status === "closed" ? "This audit is already closed." : "Waiting for the auditor to submit the on-site checklist."}</p>
              )}
            </article>
          ))}
        </div>
        {message ? <p className="mt-4 text-sm text-gray-700">{message}</p> : null}
      </div>
    </div>
  );
}
