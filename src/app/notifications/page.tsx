"use client";

import { useEffect, useState } from "react";
import { StudentNav } from "@/components/Shell";

export default function NotificationsPage() {
  const [items, setItems] = useState<Array<{ id: number; event: string; body: string }>>([]);
  useEffect(() => {
    fetch("/api/student?view=notifications").then((response) => response.json()).then((data) => setItems(data.items || []));
  }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Notifications</h1>
      {items.map((item) => (
        <article className="card" key={item.id}>
          <h3>{item.event}</h3>
          <p>{item.body}</p>
        </article>
      ))}
      <StudentNav />
    </main>
  );
}
