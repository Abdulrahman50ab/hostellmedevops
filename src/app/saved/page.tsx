"use client";

import { useEffect, useState } from "react";
import { StudentNav } from "@/components/Shell";
import { HostelCard } from "@/components/HostelCard";

export default function SavedPage() {
  const [items, setItems] = useState<Array<{ id: number }>>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/student?view=saved").then(async (response) => {
      const data = await response.json();
      if (!response.ok) setError(data.error || "Sign in required");
      else setItems(data.items || []);
    });
  }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Saved listings</h1>
      {error ? <p className="alert">{error}. <a href="/otp">Student OTP</a></p> : null}
      {items.map((hostel) => <HostelCard key={hostel.id} hostel={hostel as never} />)}
      <StudentNav />
    </main>
  );
}
