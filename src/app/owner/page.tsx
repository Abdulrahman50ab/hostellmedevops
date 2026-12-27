"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StaffNav } from "@/components/Shell";

export default function OwnerDashboardPage() {
  const [data, setData] = useState<{ properties?: Array<{ id: number; title: string; verification_status: string }>; inquiries?: number; subscription?: { plan: string; status: string } }>({});
  useEffect(() => {
    fetch("/api/owner?view=dashboard").then((response) => response.json()).then(setData);
  }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe Owner</p>
      <h1>Dashboard</h1>
      <StaffNav role="owner" />
      <section className="card">
        <p>Plan: {data.subscription?.plan || "loading"} · {data.subscription?.status}</p>
        <p>Inquiries: {data.inquiries ?? 0}</p>
        <p>Listings stay hidden until verification.</p>
      </section>
      {(data.properties || []).map((property) => (
        <article className="card" key={property.id}>
          <h3>{property.title}</h3>
          <p>Status: {property.verification_status}</p>
        </article>
      ))}
      <Link className="button" href="/owner/properties">Add property</Link>
    </main>
  );
}
