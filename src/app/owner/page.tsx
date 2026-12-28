"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardNav, StatusPill } from "@/components/DashboardNav";
import { MapPinIcon } from "@/components/icons";

type Property = {
  id: number;
  title: string;
  area: string;
  category: string;
  rent: number;
  verification_status: string;
  featured_until?: string | null;
  leads?: number;
  likes?: number;
};

export default function OwnerDashboardPage() {
  const [data, setData] = useState<{ properties?: Property[]; inquiries?: number; subscription?: { plan: string; status: string } }>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/api/owner?view=dashboard").then((response) => response.json()).then((payload) => {
      setData(payload);
      setReady(true);
    });
  }, []);

  const properties = data.properties || [];
  const pending = properties.filter((item) => item.verification_status !== "verified").length;

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DashboardNav role="owner" title="Dashboard" subtitle="Manage your listings" />
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {[
            ["Your listings", properties.length],
            ["Pending verification", pending],
            ["Student leads", data.inquiries ?? 0],
            ["Plan", ready ? data.subscription?.plan || "basic" : "..."],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-lg border bg-white p-4 card-elevated">
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Your Listings</h2>
          <Link href="/add-hostel" className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-white">Add listing</Link>
        </div>
        {properties.length === 0 ? (
          <div className="rounded-xl border bg-white p-8 text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No listings yet</h3>
            <p className="text-gray-600 mb-4">You haven&apos;t added any listings yet. Start by creating your first listing!</p>
            <Link href="/add-hostel" className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-white">Add your Listing</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <article key={property.id} className="card-elevated bg-white rounded-xl overflow-hidden">
                <div className="relative h-48 overflow-hidden">
                  <img src="/hero-hostel.jpg" alt={property.title} className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <StatusPill status={property.verification_status} />
                    {property.featured_until ? <StatusPill status="Featured" /> : null}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900">{property.title}</h3>
                  <p className="text-xs text-gray-500 mb-1 capitalize">Type: {property.category}</p>
                  <p className="flex items-center text-gray-600 mb-3 text-sm"><MapPinIcon className="w-4 h-4 mr-1" />{property.area}, Lahore</p>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="flex flex-col items-center p-2 bg-gray-50 rounded-md">
                      <span className="text-xs text-gray-500">Leads</span>
                      <span className="text-sm font-semibold">{property.leads ?? 0}</span>
                    </div>
                    <div className="flex flex-col items-center p-2 bg-gray-50 rounded-md">
                      <span className="text-xs text-gray-500">Likes</span>
                      <span className="text-sm font-semibold">{property.likes ?? 0}</span>
                    </div>
                    <div className="flex flex-col items-center p-2 bg-gray-50 rounded-md">
                      <span className="text-xs text-gray-500">Status</span>
                      <span className="text-sm font-semibold capitalize">{property.verification_status}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline space-x-1">
                      <span className="text-xl font-bold text-primary">Rs {Number(property.rent).toLocaleString()}</span>
                      <span className="text-sm text-gray-500">/month</span>
                    </div>
                    <Link href="/owner/bookings" className="text-sm font-medium text-primary">View leads</Link>
                  </div>
                  {property.verification_status !== "verified" ? (
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded p-2 mt-3">This listing stays hidden from students until platform verification.</p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
