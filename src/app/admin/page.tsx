"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";

type Listing = { id: number; title: string; verification_status: string; delisted: boolean };
type Audit = { id: number; title: string; status: string; compliance_score: number | null };

export default function AdminDashboardPage() {
  const [pending, setPending] = useState<Array<{ id: number; title: string; verification_status: string }>>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);
  const [auditorId, setAuditorId] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  async function load() {
    const [pendingData, listingData, auditData, userData] = await Promise.all([
      fetch("/api/staff?view=pending").then((response) => response.json()),
      fetch("/api/staff?view=listings").then((response) => response.json()),
      fetch("/api/staff?view=audits").then((response) => response.json()),
      fetch("/api/staff?view=users").then((response) => response.json()),
    ]);
    setPending(pendingData.items || []);
    setListings(listingData.items || []);
    setAudits(auditData.items || []);
    const auditor = (userData.items || []).find((user: { role: string }) => user.role === "auditor");
    setAuditorId(auditor?.id || null);
  }

  useEffect(() => { load(); }, []);

  async function assign(propertyId: number) {
    if (!auditorId) {
      setMessage("No auditor account is available to assign.");
      return;
    }
    const response = await fetch("/api/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "assign", propertyId, auditorId }),
    });
    const data = await response.json();
    setMessage(data.error || `Audit ${data.id} assigned`);
    load();
  }

  const verified = listings.filter((item) => item.verification_status === "verified" && !item.delisted).length;
  const rejected = listings.filter((item) => item.verification_status === "rejected").length;
  const inAudit = listings.filter((item) => item.verification_status === "audit").length;

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="admin" title="Admin Panel" subtitle="Verify hostels uploaded by hostel owners." />
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Total Listings", listings.length],
            ["Pending Listings", pending.length],
            ["In audit", inAudit],
            ["Verified listings", verified],
            ["Rejected Listings", rejected],
            ["Open audits", audits.filter((item) => item.status !== "closed").length],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-lg border bg-white p-4">
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Pending verification</h2>
          <Link href="/admin/audits" className="text-sm font-medium text-primary">Review submitted audits</Link>
        </div>
        <div className="mt-4 space-y-3">
          {pending.length === 0 ? <p className="rounded-xl border bg-white p-6 text-gray-600">No listings are waiting for verification.</p> : null}
          {pending.map((item) => (
            <article key={item.id} className="rounded-xl border bg-white p-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">{item.title}</h3>
                <div className="mt-2"><StatusPill status={item.verification_status} /></div>
              </div>
              <button type="button" className="h-10 rounded-md bg-primary px-4 text-white" onClick={() => assign(item.id)}>Assign auditor</button>
            </article>
          ))}
        </div>
        {message ? <p className="mt-4 text-sm text-gray-700">{message}</p> : null}
      </div>
    </div>
  );
}
