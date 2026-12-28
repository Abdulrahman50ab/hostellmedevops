"use client";

import { useEffect, useState } from "react";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";

type Listing = { id: number; title: string; verification_status: string; delisted: boolean };

export default function AdminListingsPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [reviews, setReviews] = useState<Array<{ id: number; comment: string; moderation_status: string }>>([]);
  const [docs, setDocs] = useState<Array<{ id: number; doc_type: string; status: string }>>([]);
  async function load() {
    const listings = await fetch("/api/staff?view=listings").then((response) => response.json());
    const reviewData = await fetch("/api/staff?view=reviews").then((response) => response.json());
    const documents = await fetch("/api/staff?view=documents").then((response) => response.json());
    setItems(listings.items || []);
    setReviews(reviewData.items || []);
    setDocs(documents.items || []);
  }
  useEffect(() => { load(); }, []);
  async function post(body: Record<string, unknown>) {
    await fetch("/api/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    load();
  }
  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="admin" title="Listings Management" subtitle="Review documents, moderate reviews, and delist unsafe hostels." />
        <h2 className="text-lg font-semibold text-gray-900 mb-3">Listings</h2>
        <div className="space-y-3">
          {items.map((item) => (
            <article className="rounded-xl border bg-white p-4 flex items-center justify-between gap-4" key={item.id}>
              <div>
                <h3 className="font-semibold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.delisted ? "Delisted" : item.verification_status === "verified" ? "Visible to students" : "Hidden until verification"}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusPill status={item.verification_status} />
                <button type="button" className="secondary h-10 rounded-md px-4" onClick={() => post({ action: "delist", propertyId: item.id })}>Delist</button>
              </div>
            </article>
          ))}
        </div>
        <h2 className="text-lg font-semibold text-gray-900 mt-8 mb-3">Owner documents</h2>
        <div className="space-y-3">
          {docs.map((item) => (
            <article className="rounded-xl border bg-white p-4 flex items-center justify-between gap-4" key={item.id}>
              <p className="text-sm text-gray-700">{item.doc_type}</p>
              <div className="flex items-center gap-3">
                <StatusPill status={item.status} />
                <button type="button" className="h-10 rounded-md bg-primary px-4 text-white" onClick={() => post({ action: "document", id: item.id, status: "approved" })}>Approve document</button>
              </div>
            </article>
          ))}
        </div>
        <h2 className="text-lg font-semibold text-gray-900 mt-8 mb-3">Reviews</h2>
        <div className="space-y-3">
          {reviews.map((item) => (
            <article className="rounded-xl border bg-white p-4" key={item.id}>
              <p className="text-gray-700">{item.comment}</p>
              <div className="mt-3 flex items-center gap-3">
                <StatusPill status={item.moderation_status} />
                <button type="button" className="secondary h-10 rounded-md px-4" onClick={() => post({ action: "moderate", id: item.id, status: "hidden" })}>Hide review</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
