"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StaffNav } from "@/components/Shell";

type Audit = { id: number; title: string; status: string };

export default function AuditorPage() {
  const [items, setItems] = useState<Audit[]>([]);
  useEffect(() => {
    fetch("/api/staff?view=audits").then((response) => response.json()).then((data) => setItems(data.items || []));
  }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe Auditor</p>
      <h1>Assigned audits</h1>
      <StaffNav role="auditor" />
      {items.map((item) => (
        <Link className="card" key={item.id} href={`/auditor/${item.id}`} style={{ display: "block" }}>
          <h3>{item.title}</h3>
          <p>Status: {item.status}</p>
        </Link>
      ))}
    </main>
  );
}
