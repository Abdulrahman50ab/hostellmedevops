"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

export default function AdminDashboardPage() {
  const [pending, setPending] = useState<Array<{ id: number; title: string }>>([]);
  const [message, setMessage] = useState("");
  async function load() {
    const response = await fetch("/api/staff?view=pending");
    const data = await response.json();
    setPending(data.items || []);
  }
  useEffect(() => { load(); }, []);
  async function assign(propertyId: number) {
    const response = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "assign", propertyId, auditorId: 3 }),
    });
    const data = await response.json();
    setMessage(data.error || `Audit ${data.id} assigned`);
    load();
  }
  return (
    <main className="wrap">
      <p className="brand">HostellMe Admin</p>
      <h1>Super admin</h1>
      <StaffNav role="admin" />
      <p className="lead">Admin sign-in requires the MFA code 123456.</p>
      {pending.map((item) => (
        <article className="card" key={item.id}>
          <h3>{item.title}</h3>
          <button type="button" onClick={() => assign(item.id)}>Assign auditor</button>
        </article>
      ))}
      {message ? <p>{message}</p> : null}
    </main>
  );
}
