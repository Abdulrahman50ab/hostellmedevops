"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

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
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 py-6">
        <Link href="/chats" className="text-sm text-primary">Back to chats</Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-3 mb-4">Chat</h1>
        <div className="space-y-3 mb-4">
          {messages.map((message) => (
            <div key={message.id} className="bg-white rounded-xl border p-3 text-sm text-gray-800">{message.body}</div>
          ))}
        </div>
        <form onSubmit={send} className="flex gap-2">
          <input name="body" placeholder="Write a message" required className="flex-1 h-10 rounded-md border px-3" />
          <button type="submit" className="h-10 px-4 rounded-md bg-primary text-white">Send</button>
        </form>
      </div>
    </div>
  );
}
