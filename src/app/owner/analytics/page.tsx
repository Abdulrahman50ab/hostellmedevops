"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

export default function OwnerAnalyticsPage() {
  const [items, setItems] = useState<Array<{ title: string; inquiries: number }>>([]);
  useEffect(() => {
    fetch("/api/owner?view=analytics").then((response) => response.json()).then((data) => setItems(data.items || []));
  }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe Owner</p>
      <h1>Analytics</h1>
      <StaffNav role="owner" />
      {items.map((item) => (
        <article className="card" key={item.title}>
          <h3>{item.title}</h3>
          <p>{item.inquiries} inquiries</p>
        </article>
      ))}
    </main>
  );
}
