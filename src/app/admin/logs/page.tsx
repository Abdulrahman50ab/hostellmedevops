"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

export default function AdminLogsPage() {
  const [items, setItems] = useState<Array<{ id: number; action: string; detail: string }>>([]);
  const [subscriptions, setSubscriptions] = useState<Array<{ id: number; plan: string; status: string }>>([]);
  useEffect(() => {
    fetch("/api/staff?view=logs").then((response) => response.json()).then((data) => setItems(data.items || []));
    fetch("/api/staff?view=subscriptions").then((response) => response.json()).then((data) => setSubscriptions(data.items || []));
  }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe Admin</p>
      <h1>Activity logs and subscriptions</h1>
      <StaffNav role="admin" />
      {subscriptions.map((item) => <p className="card" key={item.id}>{item.plan} · {item.status}</p>)}
      {items.map((item) => <p className="card" key={item.id}>{item.action}: {item.detail}</p>)}
    </main>
  );
}
