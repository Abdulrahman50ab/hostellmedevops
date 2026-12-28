"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";

type Item = { id: number; item_no: number; label: string; result: string };

export default function AuditDetailPage() {
  const params = useParams<{ id: string }>();
  const [audit, setAudit] = useState<Record<string, unknown> | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [message, setMessage] = useState("");

  async function load() {
    const response = await fetch(`/api/staff?view=audit&id=${params.id}`);
    const data = await response.json();
    setAudit(data.audit || null);
    setItems(data.items || []);
  }

  useEffect(() => { load(); }, [params.id]);

  async function post(body: Record<string, unknown>) {
    const response = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json();
    setMessage(data.error || (data.score != null ? `Audit submitted with score ${data.score}` : "Saved"));
    load();
  }

  if (!audit) return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-600">Loading audit...</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="auditor" title={String(audit.title)} subtitle="GPS check-in, photos, and the safety checklist." />
        <div className="rounded-xl border bg-white p-5 mb-6 flex flex-wrap gap-2">
          <button type="button" className="h-10 rounded-md bg-primary px-4 text-white" onClick={() => post({ action: "checkin", auditId: Number(params.id), lat: audit.lat, lng: audit.lng })}>GPS check-in</button>
          <button type="button" className="secondary h-10 rounded-md px-4" onClick={() => post({ action: "photo", auditId: Number(params.id), lat: audit.lat, lng: audit.lng, fileName: "live-entrance.jpg" })}>Capture GPS photo</button>
          <button type="button" className="secondary h-10 rounded-md px-4" onClick={() => post({ action: "submit", auditId: Number(params.id), signature: "Owner signed" })}>Submit audit</button>
        </div>
        {message ? <p className="mb-4 text-sm text-gray-700">{message}</p> : null}
        <div className="space-y-3">
          {items.map((item) => (
            <article className="rounded-xl border bg-white p-4" key={item.id}>
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm text-gray-800">{item.item_no}. {item.label}</p>
                <StatusPill status={item.result || "pending"} />
              </div>
              <div className="mt-3 flex gap-2">
                <button type="button" className="h-9 rounded-md bg-primary px-3 text-white text-sm" onClick={() => post({ action: "checklist", auditId: Number(params.id), itemId: item.id, result: "pass" })}>Pass</button>
                <button type="button" className="secondary h-9 rounded-md px-3 text-sm" onClick={() => post({ action: "checklist", auditId: Number(params.id), itemId: item.id, result: "fail" })}>Fail</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
