"use client";

import { FormEvent, useState } from "react";
import { StaffNav } from "@/components/Shell";

export default function OwnerPropertiesPage() {
  const [message, setMessage] = useState("");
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
  }
  return (
    <main className="wrap">
      <p className="brand">HostellMe Owner</p>
      <h1>Properties and documents</h1>
      <StaffNav role="owner" />
      <form className="card" onSubmit={upload}>
        <h2>CNIC and documents</h2>
        <select name="docType" defaultValue="cnic_front">
          <option value="cnic_front">CNIC front</option>
          <option value="cnic_back">CNIC back</option>
          <option value="ownership_deed">Ownership deed</option>
          <option value="lease">Lease</option>
          <option value="utility_bill">Utility bill</option>
        </select>
        <input name="fileName" defaultValue="cnic-front.jpg" />
        <input name="cnic" defaultValue="35202-1234567-1" />
        <button type="submit">Upload document</button>
      </form>
      <form className="card" onSubmit={add}>
        <h2>Add property</h2>
        <input name="title" defaultValue="New Raiwind Hostel" />
        <textarea name="description" defaultValue="Rooms near campus with itemized charges." />
        <select name="category"><option value="hostel">Hostel</option><option value="room">Room</option><option value="flat">Flat</option></select>
        <select name="gender"><option>Male only</option><option>Female only</option></select>
        <select name="area"><option>Raiwind Road</option><option>Johar Town</option><option>Canal Road</option></select>
        <input name="address" defaultValue="Raiwind Road, Lahore" />
        <input name="rent" type="number" defaultValue="15000" />
        <input name="electricity" type="number" defaultValue="1500" />
        <input name="meals" type="number" defaultValue="4000" />
        <input name="deposit" type="number" defaultValue="10000" />
        <select name="roomType"><option value="single">Single</option><option value="double">Double</option><option value="dorm">Dorm</option></select>
        <input name="capacity" type="number" defaultValue="4" />
        <label><input type="checkbox" name="femaleWarden" style={{ width: "auto" }} /> Female warden</label>
        <button type="submit">Submit for audit</button>
      </form>
      {message ? <p>{message}</p> : null}
    </main>
  );
}
