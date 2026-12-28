"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { BuildingIcon, MapPinIcon, SearchIcon, UserIcon } from "@/components/icons";
import { UNIVERSITIES } from "@/lib/constants";
import { LAHORE_AREAS } from "@/lib/listingView";

export function SearchBar({ variant = "hero" }: { variant?: "hero" | "compact" }) {
  const router = useRouter();
  const [city, setCity] = useState("");
  const hero = variant === "hero";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    for (const [key, value] of form.entries()) {
      if (String(value)) params.set(key, String(value));
    }
    router.push(`/search?${params.toString()}`);
  }

  return (
    <form onSubmit={onSubmit} className={hero ? "max-w-4xl mx-auto mb-8" : ""}>
      <div className={`bg-white rounded-xl shadow-lg border ${hero ? "p-6" : "p-4"}`}>
        <div className={`grid gap-6 ${hero ? "md:grid-cols-4" : "md:grid-cols-3"}`}>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center">
              <MapPinIcon className="w-4 h-4 mr-1" />
              City
            </label>
            <select
              name="city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm"
            >
              <option value="">Select city</option>
              <option value="Lahore">Lahore</option>
              <option value="more" disabled>More cities Coming soon</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center">
              <MapPinIcon className="w-4 h-4 mr-1" />
              Area
            </label>
            <select name="area" defaultValue="" className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm">
              <option value="">{city ? "Select area" : "Select a city first"}</option>
              {city ? LAHORE_AREAS.map((area) => <option key={area}>{area}</option>) : null}
            </select>
          </div>
          {hero ? null : (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center">Nearest University</label>
              <select name="university" defaultValue="" className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm">
                <option value="">{city ? "Select university" : "Select a city first"}</option>
                {city ? UNIVERSITIES.map((item) => <option key={item.name}>{item.name}</option>) : null}
              </select>
            </div>
          )}
          {hero ? null : (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center">
                <UserIcon className="w-4 h-4 mr-1" />
                Gender
              </label>
              <select name="gender" defaultValue="" className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm">
                <option value="">Select preference</option>
                <option value="boys">Boys Only</option>
                <option value="girls">Girls Only</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>
          )}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center">
              <BuildingIcon className="w-4 h-4 mr-1" />
              Property Type
            </label>
            <select name="category" defaultValue="" className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm">
              <option value="">Select type</option>
              <option value="hostel">Hostel (Sharing Room)</option>
              <option value="room">Room</option>
              <option value="flat">Flat</option>
            </select>
          </div>
          <div className="flex items-end">
            <button type="submit" className="w-full h-10 inline-flex items-center justify-center rounded-md bg-primary text-white text-sm font-medium shadow-lg">
              <SearchIcon className="w-5 h-5 mr-2" />
              Search Hostels
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
