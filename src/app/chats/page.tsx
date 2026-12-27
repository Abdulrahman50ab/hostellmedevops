"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StudentNav } from "@/components/Shell";

type Chat = { id: number; title: string; owner_name: string };

export default function ChatsPage() {
  const [items, setItems] = useState<Chat[]>([]);
  useEffect(() => {
    fetch("/api/student?view=chats").then((response) => response.json()).then((data) => setItems(data.items || []));
  }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Chats</h1>
      {items.map((chat) => (
        <Link className="card" key={chat.id} href={`/chats/${chat.id}`} style={{ display: "block" }}>
          <h3>{chat.title}</h3>
          <p className="muted">{chat.owner_name}</p>
        </Link>
      ))}
      <StudentNav />
    </main>
  );
}
