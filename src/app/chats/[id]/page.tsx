"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { StudentNav } from "@/components/Shell";

export default function ChatPage() {
  const params = useParams<{ id: string }>();
  const [messages, setMessages] = useState<Array<{ id: number; body: string }>>([]);

  async function load() {
    const response = await fetch(`/api/chats/${params.id}`);
    const data = await response.json();
    setMessages(data.messages || []);
  }

  useEffect(() => { load(); }, [params.id]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await fetch("/api/student", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "message", conversationId: Number(params.id), body: form.get("body") }),
    });
    event.currentTarget.reset();
    load();
  }

  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Chat</h1>
      {messages.map((message) => <p className="card" key={message.id}>{message.body}</p>)}
      <form className="card" onSubmit={send}>
        <input name="body" placeholder="Write a message" required />
        <button type="submit">Send</button>
      </form>
      <StudentNav />
    </main>
  );
}
