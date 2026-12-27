"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

type User = { id: number; name: string; role: string; status: string };

export default function AdminUsersPage() {
  const [items, setItems] = useState<User[]>([]);
  async function load() {
    const response = await fetch("/api/staff?view=users");
    const data = await response.json();
    setItems(data.items || []);
  }
  useEffect(() => { load(); }, []);
  async function suspend(userId: number) {
    await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "suspend", userId }),
    });
    load();
  }
  return (
    <main className="wrap">
      <p className="brand">HostellMe Admin</p>
      <h1>Users</h1>
      <StaffNav role="admin" />
      {items.map((item) => (
        <article className="card" key={item.id}>
          <h3>{item.name}</h3>
          <p>{item.role} · {item.status}</p>
          <button type="button" onClick={() => suspend(item.id)}>Suspend</button>
        </article>
      ))}
    </main>
  );
}
