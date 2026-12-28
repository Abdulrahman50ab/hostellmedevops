"use client";

import { useEffect, useState } from "react";

export default function NotificationsPage() {
  const [items, setItems] = useState<Array<{ id: number; event: string; body: string }>>([]);
  useEffect(() => {
    fetch("/api/student?view=notifications").then((response) => response.json()).then((data) => setItems(data.items || []));
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
        {items.map((item) => (
          <article className="bg-white rounded-xl border p-5" key={item.id}>
            <h3 className="font-semibold">{item.event}</h3>
            <p className="text-gray-600">{item.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
