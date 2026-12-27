"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

type Tenant = { id: number; student_name: string; amount_due: number; amount_paid: number };

export default function OwnerDuesPage() {
  const [items, setItems] = useState<Tenant[]>([]);
  async function load() {
    const response = await fetch("/api/owner?view=dues");
    const data = await response.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe Owner</p>
      <h1>Tenant dues</h1>
      <StaffNav role="owner" />
      {items.map((item) => (
        <article className="card" key={item.id}>
          <h3>{item.student_name}</h3>
          <p>Due PKR {item.amount_due} · Paid PKR {item.amount_paid}</p>
        </article>
      ))}
    </main>
  );
}
