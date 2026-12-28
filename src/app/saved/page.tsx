"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HostelCard } from "@/components/HostelCard";
import { ChevronLeftIcon, HeartIcon, SearchIcon } from "@/components/icons";
import type { HostelCardData } from "@/lib/listingView";

export default function SavedPage() {
  const router = useRouter();
  const [items, setItems] = useState<HostelCardData[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student?view=saved").then(async (response) => {
      const data = await response.json();
      if (!response.ok) setError(data.error || "Sign in required");
      else setItems(data.items || []);
      setLoading(false);
    });
  }, []);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="rounded-lg border bg-white p-8 text-center">
          <HeartIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Please Login</h3>
          <p className="text-gray-600 mb-4">You need to be logged in to view your liked hostels.</p>
          <Link href="/login" className="inline-flex h-10 items-center rounded-md px-4 bg-primary text-white">Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button type="button" onClick={() => router.back()} className="inline-flex items-center h-10 px-4 mb-4 rounded-md border bg-white">
          <ChevronLeftIcon className="w-6 h-6" />
          Back
        </button>
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Saved Hostels</h1>
          <p className="text-gray-600 mt-1">Your liked and saved hostels</p>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((item) => (
              <div key={item} className="animate-pulse">
                <div className="bg-gray-200 rounded-lg h-64 mb-4" />
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
              </div>
            ))}
          </div>
        ) : items.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {items.map((hostel) => <HostelCard key={hostel.id} hostel={hostel} />)}
          </div>
        ) : (
          <div className="rounded-lg border bg-white p-8 text-center">
            <HeartIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Saved Hostels</h3>
            <p className="text-gray-600 mb-6">Start exploring hostels and save the ones you like by clicking the heart icon.</p>
            <Link href="/search" className="inline-flex items-center h-10 rounded-md px-4 bg-primary text-white">
              <SearchIcon className="w-4 h-4 mr-2" />
              Browse Hostels
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
