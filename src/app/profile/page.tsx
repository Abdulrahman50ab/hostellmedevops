"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StudentNav } from "@/components/Shell";

export default function ProfilePage() {
  const [user, setUser] = useState<{ name: string; role: string; phone: string | null } | null>(null);
  useEffect(() => {
    fetch("/api/auth/me").then((response) => response.json()).then((data) => setUser(data.user));
  }, []);
  async function logout() {
    await fetch("/api/auth/me", { method: "DELETE" });
    window.location.href = "/signin";
  }
  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Profile</h1>
      <section className="card">
        <p>{user ? `${user.name} · ${user.role}` : "Not signed in"}</p>
        <p className="muted">{user?.phone}</p>
      </section>
      <div className="row">
        <Link className="button secondary" href="/signin">Sign in</Link>
        <Link className="button secondary" href="/otp">Student OTP</Link>
        <Link className="button secondary" href="/bookings">My bookings</Link>
        <Link className="button secondary" href="/notifications">Notifications</Link>
        <Link className="button secondary" href="/settings">Settings</Link>
        <button type="button" onClick={logout}>Sign out</button>
      </div>
      <StudentNav />
    </main>
  );
}
