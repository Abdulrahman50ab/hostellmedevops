"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { AMENITIES } from "@/lib/constants";
import { LAHORE_AREAS } from "@/lib/listingView";

export default function AddHostelPage() {
  const [role, setRole] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/auth/me").then((response) => response.json()).then((data) => setRole(data.user?.role || ""));
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const gender = String(form.get("gender"));
    const response = await fetch("/api/owner", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "property",
        title: form.get("title"),
        description: form.get("description"),
        category: form.get("category"),
        gender: gender === "girls" ? "Female only" : gender === "boys" ? "Male only" : "Mixed",
        area: form.get("area"),
        address: form.get("address"),
        rent: form.get("rent"),
        electricity: form.get("electricity") || 0,
        meals: form.get("meals") || 0,
        deposit: form.get("deposit") || 0,
        roomType: "double",
        capacity: 2,
        femaleWarden: gender === "girls",
        universityId: 1,
      }),
    });
    const data = await response.json();
    setMessage(data.error || `Congratulations! Property ${data.id} submitted for verification.`);
  }

  if (role === null) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" /></div>;
  if (!role) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl border p-8 text-center">
          <h1 className="text-2xl font-bold mb-2">Add your Listing</h1>
          <p className="text-gray-600 mb-4">Login as a hostel owner to publish a listing.</p>
          <Link href="/login" className="inline-flex h-10 items-center rounded-md px-4 bg-primary text-white">Login</Link>
        </div>
      </div>
    );
  }
  if (role !== "owner") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-xl border p-8 text-center">
          <h1 className="text-2xl font-bold mb-2">Owner account required</h1>
          <p className="text-gray-600 mb-4">Student accounts can search and save hostels. Use the owner login to add a listing.</p>
          <Link href="/login" className="inline-flex h-10 items-center rounded-md px-4 bg-primary text-white">Owner Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 pb-24 md:pb-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Add your Listing</h1>
          <p className="text-gray-600">Share your hostel, room, or flat with students in Lahore.</p>
        </div>
        <form onSubmit={onSubmit} className="bg-white rounded-xl border p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hostel Name *</label>
              <input name="title" required className="flex h-10 w-full rounded-md border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
              <select className="flex h-10 w-full rounded-md border px-3 text-sm" defaultValue="Lahore">
                <option>Lahore</option>
                <option disabled>More cities Coming soon</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Area/Neighborhood *</label>
              <select name="area" className="flex h-10 w-full rounded-md border px-3 text-sm">
                {LAHORE_AREAS.map((area) => <option key={area}>{area}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Monthly Rent (Rs) *</label>
              <input name="rent" type="number" required className="flex h-10 w-full rounded-md border px-3 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
              <select name="category" className="flex h-10 w-full rounded-md border px-3 text-sm">
                <option value="hostel">Hostel (Sharing Room)</option>
                <option value="room">Room</option>
                <option value="flat">Flat</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Gender Preference *</label>
              <select name="gender" className="flex h-10 w-full rounded-md border px-3 text-sm">
                <option value="boys">Boys Only</option>
                <option value="girls">Girls Only</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
            <input name="address" className="flex h-10 w-full rounded-md border px-3 text-sm" placeholder="Street, Lahore" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
            <textarea name="description" required className="w-full rounded-md border px-3 py-2 text-sm min-h-[120px]" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Amenities (Please select only that apply)</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {AMENITIES.map((item) => (
                <label key={item} className="flex items-center gap-2 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={selected.includes(item)}
                    onChange={() => setSelected((current) => current.includes(item) ? current.filter((name) => name !== item) : [...current, item])}
                  />
                  {item}
                </label>
              ))}
            </div>
            {selected.length ? <p className="text-sm text-gray-600 mt-3">Selected Amenities: {selected.join(", ")}</p> : null}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <input name="electricity" type="number" placeholder="Electricity" className="flex h-10 w-full rounded-md border px-3 text-sm" />
            <input name="meals" type="number" placeholder="Meals" className="flex h-10 w-full rounded-md border px-3 text-sm" />
            <input name="deposit" type="number" placeholder="Deposit" className="flex h-10 w-full rounded-md border px-3 text-sm" />
          </div>
          {message ? <p className="text-sm text-gray-700">{message}</p> : null}
          <button type="submit" className="w-full h-11 rounded-md bg-primary text-white font-medium">Submit listing</button>
        </form>
      </div>
    </div>
  );
}
