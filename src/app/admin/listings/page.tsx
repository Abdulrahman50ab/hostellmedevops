"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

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
    <main className="wrap">
      <p className="brand">HostellMe Admin</p>
      <h1>Listings, documents, and reviews</h1>
      <StaffNav role="admin" />
      {items.map((item) => (
        <article className="card" key={item.id}>
          <h3>{item.title}</h3>
          <p>{item.verification_status} · delisted {String(item.delisted)}</p>
          <button type="button" onClick={() => post({ action: "delist", propertyId: item.id })}>Delist</button>
        </article>
      ))}
      <h2>Documents</h2>
      {docs.map((item) => (
        <article className="card" key={item.id}>
          <p>{item.doc_type} · {item.status}</p>
          <button type="button" onClick={() => post({ action: "document", id: item.id, status: "approved" })}>Approve document</button>
        </article>
      ))}
      <h2>Reviews</h2>
      {reviews.map((item) => (
        <article className="card" key={item.id}>
          <p>{item.comment}</p>
          <button type="button" onClick={() => post({ action: "moderate", id: item.id, status: "hidden" })}>Hide review</button>
        </article>
      ))}
    </main>
  );
}
