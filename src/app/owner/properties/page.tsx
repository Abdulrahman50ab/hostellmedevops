"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";

type Property = { id: number; title: string; verification_status: string; area: string; rent: number };
type Doc = { id: number; doc_type: string; status: string; file_name: string };

export default function OwnerPropertiesPage() {
  const [message, setMessage] = useState("");
  const [properties, setProperties] = useState<Property[]>([]);
  const [docs, setDocs] = useState<Doc[]>([]);

  async function load() {
    const dashboard = await fetch("/api/owner?view=dashboard").then((response) => response.json());
    const documents = await fetch("/api/owner?view=documents").then((response) => response.json());
    setProperties(dashboard.properties || []);
    setDocs(documents.items || []);
  }

  useEffect(() => { load(); }, []);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "document", docType: form.get("docType"), fileName: form.get("fileName"), cnic: form.get("cnic") }),
    });
    const data = await response.json();
    setMessage(data.error || "Document screened");
    load();
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "property",
        title: form.get("title"),
        description: form.get("description"),
        category: form.get("category"),
        gender: form.get("gender"),
        area: form.get("area"),
        address: form.get("address"),
        rent: form.get("rent"),
        electricity: form.get("electricity"),
        meals: form.get("meals"),
        deposit: form.get("deposit"),
        roomType: form.get("roomType"),
        capacity: form.get("capacity"),
        femaleWarden: form.get("femaleWarden") === "on",
        universityId: 1,
      }),
    });
    const data = await response.json();
    setMessage(data.error || `Property ${data.id} submitted for verification`);
    load();
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="owner" title="Listings" subtitle="Upload documents and submit hostels for verification." />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form className="rounded-xl border bg-white p-6 space-y-3" onSubmit={upload}>
            <h2 className="text-lg font-semibold text-gray-900">CNIC and documents</h2>
            <select name="docType" defaultValue="cnic_front" className="flex h-10 w-full rounded-md border px-3 text-sm">
              <option value="cnic_front">CNIC front</option>
              <option value="cnic_back">CNIC back</option>
              <option value="ownership_deed">Ownership deed</option>
              <option value="lease">Lease</option>
              <option value="utility_bill">Utility bill</option>
            </select>
            <input name="fileName" defaultValue="cnic-front.jpg" className="flex h-10 w-full rounded-md border px-3 text-sm" />
            <input name="cnic" defaultValue="35202-1234567-1" className="flex h-10 w-full rounded-md border px-3 text-sm" />
            <button type="submit" className="h-10 rounded-md bg-primary px-4 text-white">Upload document</button>
          </form>
          <form className="rounded-xl border bg-white p-6 space-y-3" onSubmit={add}>
            <h2 className="text-lg font-semibold text-gray-900">Add property</h2>
            <input name="title" defaultValue="New Raiwind Hostel" className="flex h-10 w-full rounded-md border px-3 text-sm" />
            <textarea name="description" defaultValue="Rooms near campus with itemized charges." className="w-full rounded-md border px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <select name="category" className="h-10 rounded-md border px-3 text-sm"><option value="hostel">Hostel</option><option value="room">Room</option><option value="flat">Flat</option></select>
              <select name="gender" className="h-10 rounded-md border px-3 text-sm"><option>Male only</option><option>Female only</option></select>
              <select name="area" className="h-10 rounded-md border px-3 text-sm"><option>Raiwind Road</option><option>Johar Town</option><option>Canal Road</option></select>
              <input name="rent" type="number" defaultValue="15000" className="h-10 rounded-md border px-3 text-sm" />
            </div>
            <input name="address" defaultValue="Raiwind Road, Lahore" className="flex h-10 w-full rounded-md border px-3 text-sm" />
            <div className="grid grid-cols-3 gap-3">
              <input name="electricity" type="number" defaultValue="1500" className="h-10 rounded-md border px-3 text-sm" />
              <input name="meals" type="number" defaultValue="4000" className="h-10 rounded-md border px-3 text-sm" />
              <input name="deposit" type="number" defaultValue="10000" className="h-10 rounded-md border px-3 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select name="roomType" className="h-10 rounded-md border px-3 text-sm"><option value="single">Single</option><option value="double">Double</option><option value="dorm">Dorm</option></select>
              <input name="capacity" type="number" defaultValue="4" className="h-10 rounded-md border px-3 text-sm" />
            </div>
            <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" name="femaleWarden" /> Female warden</label>
            <button type="submit" className="h-10 rounded-md bg-primary px-4 text-white">Submit for audit</button>
          </form>
        </div>
        {message ? <p className="mt-4 text-sm text-gray-700">{message}</p> : null}
        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">Submitted listings</h2>
        <div className="space-y-3">
          {properties.map((property) => (
            <article key={property.id} className="rounded-xl border bg-white p-4 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-semibold text-gray-900">{property.title}</h3>
                <p className="text-sm text-gray-600">{property.area} · Rs {property.rent}</p>
              </div>
              <StatusPill status={property.verification_status} />
            </article>
          ))}
        </div>
        <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">Documents</h2>
        <div className="space-y-3">
          {docs.map((doc) => (
            <article key={doc.id} className="rounded-xl border bg-white p-4 flex items-center justify-between">
              <p className="text-sm text-gray-700">{doc.doc_type} · {doc.file_name}</p>
              <StatusPill status={doc.status} />
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
