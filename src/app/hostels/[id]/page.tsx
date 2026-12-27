"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { StudentNav } from "@/components/Shell";

export default function HostelDetailPage() {
  const params = useParams<{ id: string }>();
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`/api/hostels/${params.id}`).then((response) => response.json()).then(setData);
  }, [params.id]);

  async function act(action: string, extra: Record<string, unknown> = {}) {
    const response = await fetch("/api/student", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, propertyId: Number(params.id), ...extra }),
    });
    const result = await response.json();
    setMessage(result.error || "Saved");
  }

  async function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await act("review", {
      cleanliness: Number(form.get("cleanliness")),
      food: Number(form.get("food")),
      security: Number(form.get("security")),
      management: Number(form.get("management")),
      comment: String(form.get("comment")),
    });
  }

  if (!data) return <main className="wrap"><p>Loading listing...</p></main>;
  if (data.error) return <main className="wrap"><p className="alert">{String(data.error)}</p><StudentNav /></main>;
  const hostel = data.hostel as Record<string, unknown>;
  const amenities = (data.amenities as Array<{ name: string }>) || [];
  const rooms = (data.rooms as Array<{ room_type: string; capacity: number; occupied: number }>) || [];
  const reviews = (data.reviews as Array<{ comment: string; cleanliness: number }>) || [];
  const phone = String(hostel.owner_phone || "");

  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <span className="badge">Verified</span>
      <h1>{String(hostel.title)}</h1>
      <p className="muted">{String(hostel.gender_policy)} · {String(hostel.area)}</p>
      <p>{String(hostel.description)}</p>
      <section className="card">
        <h2>Fee calculator</h2>
        <p>Rent: PKR {String(hostel.rent)}</p>
        <p>Electricity ({String(hostel.electricity_mode)}): PKR {String(hostel.electricity_amount)}</p>
        <p>Meals: PKR {String(hostel.meal_charge)}</p>
        <p className="rent">Monthly total: PKR {String(hostel.monthly_total)}</p>
        <p>Refundable deposit: PKR {String(hostel.deposit)}</p>
      </section>
      <section className="card">
        <h2>Campus distance</h2>
        <p>{String(hostel.university_name)}</p>
        <p>{String(hostel.distance_m)} m · {String(hostel.walk_min)} min walk · {String(hostel.drive_min)} min drive</p>
      </section>
      <section className="card">
        <h2>Rooms</h2>
        {rooms.map((room, index) => (
          <p key={index}>{room.room_type}: {room.capacity - room.occupied} beds free of {room.capacity}</p>
        ))}
        <p className="muted">{amenities.map((item) => item.name).join(", ")}</p>
      </section>
      <div className="row">
        <button type="button" onClick={() => act("save")}>Save</button>
        <button type="button" onClick={() => act("inquire")}>Request booking</button>
        <a className="button secondary" href={`https://wa.me/92${phone.replace(/^0/, "")}`}>WhatsApp owner</a>
        <a className="button secondary" href="/compare">Compare</a>
      </div>
      {message ? <p>{message}</p> : null}
      <section className="card">
        <h2>Verified stay review</h2>
        <form onSubmit={review}>
          <input name="cleanliness" type="number" min="1" max="5" defaultValue="5" />
          <input name="food" type="number" min="1" max="5" defaultValue="5" />
          <input name="security" type="number" min="1" max="5" defaultValue="5" />
          <input name="management" type="number" min="1" max="5" defaultValue="5" />
          <textarea name="comment" defaultValue="Clean rooms and clear charges." />
          <button type="submit">Submit review</button>
        </form>
        {reviews.map((reviewItem, index) => <p key={index}>{reviewItem.comment}</p>)}
      </section>
      <button className="secondary" type="button" onClick={() => act("report", { reason: "Listing details look outdated" })}>Report listing</button>
      <StudentNav />
    </main>
  );
}
