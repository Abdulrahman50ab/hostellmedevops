"use client";

import { useEffect, useState } from "react";
import { HostelCard } from "@/components/HostelCard";
import { SearchBar } from "@/components/SearchBar";
import { AMENITIES } from "@/lib/constants";
import type { HostelCardData } from "@/lib/listingView";

export default function SearchPage() {
  const [hostels, setHostels] = useState<HostelCardData[]>([]);
  const [count, setCount] = useState(0);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(true);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [amenity, setAmenity] = useState("");
  const [rating, setRating] = useState("");
  const [sort, setSort] = useState("featured");

  async function load(extra?: URLSearchParams) {
    setLoading(true);
    const next = extra || new URLSearchParams(window.location.search);
    if (min) next.set("min", min);
    if (max) next.set("budget", max);
    if (amenity) next.set("amenity", amenity);
    if (rating) next.set("rating", rating);
    next.set("sort", sort);
    const response = await fetch(`/api/hostels?${next.toString()}`);
    const data = await response.json();
    setHostels(data.hostels || []);
    setCount(data.count || 0);
    setLoading(false);
  }

  useEffect(() => {
    load(new URLSearchParams(window.location.search));
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <h1 className="text-3xl font-bold text-gray-900">Search</h1>
        <p className="text-gray-600 mt-1">Find hostels that match your preferences</p>
      </div>
      <div className="bg-white border-b mt-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <SearchBar variant="compact" />
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6">
          <div className="mb-4 lg:mb-0">
            <h2 className="text-xl md:text-2xl font-bold text-gray-900">{count} Hostels</h2>
            <p className="text-sm md:text-base text-gray-600">Verified listings in Lahore</p>
          </div>
          <div className="flex items-center space-x-4">
            <select value={sort} onChange={(event) => { setSort(event.target.value); }} className="h-10 rounded-md border px-3 text-sm w-40 md:w-48">
              <option value="featured">Most Relevant</option>
              <option value="rent">Price: Low to High</option>
              <option value="rent_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
            <div className="flex items-center border rounded-lg">
              <button type="button" className={`h-10 px-3 rounded-r-none ${view === "grid" ? "bg-primary text-white" : "bg-white"}`} onClick={() => setView("grid")}>Grid</button>
              <button type="button" className={`h-10 px-3 rounded-l-none ${view === "list" ? "bg-primary text-white" : "bg-white"}`} onClick={() => setView("list")}>List</button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <aside className="bg-white rounded-xl p-6 space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Filters</h3>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-3 block">Price Range (Rs)</label>
              <div className="grid grid-cols-2 gap-3">
                <input value={min} onChange={(event) => setMin(event.target.value)} placeholder="Minimum" className="h-10 rounded-md border px-3 text-sm" />
                <input value={max} onChange={(event) => setMax(event.target.value)} placeholder="Maximum" className="h-10 rounded-md border px-3 text-sm" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-3 block">Amenities</label>
              <select value={amenity} onChange={(event) => setAmenity(event.target.value)} className="w-full h-10 rounded-md border px-3 text-sm">
                <option value="">Any amenity</option>
                {AMENITIES.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-3 block">Minimum Rating</label>
              <select value={rating} onChange={(event) => setRating(event.target.value)} className="w-full h-10 rounded-md border px-3 text-sm">
                <option value="">Any rating</option>
                <option value="3">3+</option>
                <option value="4">4+</option>
                <option value="5">5</option>
              </select>
            </div>
            <button type="button" className="w-full h-10 rounded-md bg-primary text-white" onClick={() => load(new URLSearchParams(window.location.search))}>Apply filters</button>
            <button
              type="button"
              className="w-full h-10 rounded-md border bg-white"
              onClick={() => {
                setMin("");
                setMax("");
                setAmenity("");
                setRating("");
                setSort("featured");
                load(new URLSearchParams());
              }}
            >
              Clear All Filters
            </button>
          </aside>
          <div className="md:col-span-3">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[1, 2, 3, 4].map((item) => (
                  <div key={item} className="animate-pulse">
                    <div className="bg-gray-200 rounded-lg h-64 mb-4" />
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-2" />
                  </div>
                ))}
              </div>
            ) : hostels.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No hostel for this search found</h3>
                <p className="text-gray-600">Try adjusting your filters or search criteria</p>
              </div>
            ) : (
              <div className={view === "grid" ? "grid grid-cols-1 md:grid-cols-2 gap-8" : "space-y-4"}>
                {hostels.map((hostel) => (
                  <HostelCard key={hostel.id} hostel={hostel} layout={view === "list" ? "horizontal" : "vertical"} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
