"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Chat = { id: number; title: string; owner_name: string };

export default function ChatsPage() {
  const [items, setItems] = useState<Chat[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student?view=chats").then(async (response) => {
      const data = await response.json();
      if (!response.ok) setError(data.error || "Failed to load chats");
      else setItems(data.items || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-gray-900">Chats</h1>
        <p className="text-gray-600 mt-1">Conversations with hosts and other users</p>
        <div className="mt-6 rounded-lg border bg-white">
          {loading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-gray-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/3 bg-gray-200 rounded" />
                    <div className="h-4 w-2/3 bg-gray-200 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <p className="p-6 text-red-600 text-sm">{error}. <Link href="/login" className="text-primary">Login</Link></p>
          ) : items.length === 0 ? (
            <p className="p-6 text-gray-600">You have no chats yet.</p>
          ) : (
            <div className="divide-y">
              {items.map((chat) => (
                <Link key={chat.id} href={`/chats/${chat.id}`} className="w-full flex items-center gap-3 text-left hover:bg-accent px-4 py-3">
                  <div className="h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center font-semibold">
                    {chat.owner_name.slice(0, 1)}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center justify-between">
                      <p className="font-medium truncate">{chat.owner_name}</p>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{chat.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
