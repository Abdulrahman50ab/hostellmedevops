"use client";

import { FormEvent, useEffect, useState } from "react";
import { StudentNav } from "@/components/Shell";
import { HostelCard } from "@/components/HostelCard";

export default function SearchPage() {
  const [hostels, setHostels] = useState<Array<{ id: number }>>([]);
  const [count, setCount] = useState(0);
  const [view, setView] = useState<"grid" | "list">("list");

  async function load(params: URLSearchParams) {
    const response = await fetch(`/api/hostels?${params.toString()}`);
    const data = await response.json();
    setHostels(data.hostels || []);
    setCount(data.count || 0);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    load(params);
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams();
    for (const [key, value] of form.entries()) {
      if (String(value)) params.set(key, String(value));
    }
    load(params);
  }

  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Search</h1>
      <form className="card" onSubmit={onSubmit}>
        <label>City</label>
        <input name="city" defaultValue="Lahore" readOnly />
        <label>Area</label>
        <select name="area" defaultValue="">
          <option value="">All areas</option>
          <option>Raiwind Road</option>
          <option>Johar Town</option>
          <option>Canal Road</option>
        </select>
        <label>Nearest university</label>
        <select name="university" defaultValue="">
          <option value="">All universities</option>
          <option>Riphah International University</option>
          <option>COMSATS University</option>
          <option>UMT</option>
          <option>University of Lahore</option>
        </select>
        <label>Gender</label>
        <select name="gender" defaultValue="">
          <option value="">Any</option>
          <option>Male only</option>
          <option>Female only</option>
        </select>
        <label>Property type</label>
        <select name="category" defaultValue="">
          <option value="">Any</option>
          <option value="hostel">Hostel</option>
          <option value="room">Room</option>
          <option value="flat">Flat</option>
        </select>
        <label>Maximum rent</label>
        <input name="budget" type="number" placeholder="20000" />
        <label><input type="checkbox" name="meals" value="1" style={{ width: "auto" }} /> Meals</label>
        <label><input type="checkbox" name="ac" value="1" style={{ width: "auto" }} /> AC</label>
        <label><input type="checkbox" name="wifi" value="1" style={{ width: "auto" }} /> Wi-Fi</label>
        <label>Sort</label>
        <select name="sort" defaultValue="featured">
          <option value="featured">Featured</option>
          <option value="rent">Rent</option>
          <option value="distance">Distance</option>
        </select>
        <button type="submit">Apply filters</button>
      </form>
      <div className="row">
        <p>{count} verified results</p>
        <button className="secondary" type="button" onClick={() => setView(view === "list" ? "grid" : "list")}>
          {view === "list" ? "Grid view" : "List view"}
        </button>
        <a className="button secondary" href="/map">Map view</a>
      </div>
      <div className={view === "grid" ? "grid" : ""} style={view === "grid" ? { gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" } : undefined}>
        {hostels.map((hostel) => <HostelCard key={hostel.id} hostel={hostel as never} />)}
      </div>
      <StudentNav />
    </main>
  );
}
