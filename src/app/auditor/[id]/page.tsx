"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { StaffNav } from "@/components/Shell";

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
    setMessage(data.error || `Score ${data.score ?? ""}`.trim());
    load();
  }

  if (!audit) return <main className="wrap"><p>Loading audit...</p></main>;

  return (
    <main className="wrap">
      <p className="brand">HostellMe Auditor</p>
      <h1>{String(audit.title)}</h1>
      <StaffNav role="auditor" />
      <div className="row">
        <button type="button" onClick={() => post({ action: "checkin", auditId: Number(params.id), lat: audit.lat, lng: audit.lng })}>GPS check-in</button>
        <button type="button" onClick={() => post({ action: "photo", auditId: Number(params.id), lat: audit.lat, lng: audit.lng, fileName: "live-entrance.jpg" })}>Capture GPS photo</button>
        <button type="button" onClick={() => post({ action: "submit", auditId: Number(params.id), signature: "Owner signed" })}>Submit audit</button>
      </div>
      {message ? <p>{message}</p> : null}
      {items.map((item) => (
        <article className="card" key={item.id}>
          <p>{item.item_no}. {item.label}</p>
          <p className="muted">{item.result}</p>
          <button type="button" onClick={() => post({ action: "checklist", auditId: Number(params.id), itemId: item.id, result: "pass" })}>Pass</button>
        </article>
      ))}
    </main>
  );
}
