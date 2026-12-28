"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeftIcon, HeartIcon, MapPinIcon, PhoneIcon, StarIcon } from "@/components/icons";
import { amenityList, genderLabel } from "@/lib/listingView";

export default function HostelDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [message, setMessage] = useState("");
  const [reportOpen, setReportOpen] = useState(false);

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

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading details...</p>
      </div>
    );
  }
  if (data.error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-lg font-semibold text-gray-900 mb-2">Accommodation Not Found</h1>
          <p className="text-gray-600 mb-4">The accommodation you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <button type="button" className="h-10 px-4 rounded-md bg-primary text-white" onClick={() => router.push("/search")}>Go Back</button>
        </div>
      </div>
    );
  }

  const hostel = data.hostel as Record<string, unknown>;
  const amenities = ((data.amenities as Array<{ name: string }>) || []).map((item) => item.name);
  const rooms = (data.rooms as Array<{ room_type: string; capacity: number; occupied: number }>) || [];
  const reviews = (data.reviews as Array<{ comment: string; cleanliness: number }>) || [];
  const phone = String(hostel.owner_phone || "");
  const rating = reviews.length
    ? reviews.reduce((sum, item) => sum + Number(item.cleanliness || 0), 0) / reviews.length
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button type="button" onClick={() => router.back()} className="inline-flex items-center h-10 px-4 mb-4 rounded-md border bg-white">
          <ChevronLeftIcon className="w-6 h-6" />
          Back
        </button>
        <div className="relative mb-8">
          <div className="relative h-96 md:h-[500px] rounded-2xl overflow-hidden bg-gray-200">
            <img src="/hero-hostel.jpg" alt={String(hostel.title)} className="w-full h-full object-cover" />
            <button type="button" onClick={() => act("save")} className="absolute top-4 right-4 p-2 bg-white/80 hover:bg-white rounded-full text-gray-700">
              <HeartIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl p-6 card-elevated">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{String(hostel.title)}</h1>
                  <p className="flex items-center text-gray-600 mt-2">
                    <MapPinIcon className="w-4 h-4 mr-1" />
                    {String(hostel.address || `${hostel.area}, Lahore`)}
                  </p>
                </div>
                <span className="px-2 py-1 rounded-md text-xs font-medium capitalize bg-purple-100 text-purple-800">{genderLabel(String(hostel.gender_policy))}</span>
              </div>
              <div className="flex items-baseline space-x-1 mt-4">
                <span className="text-3xl font-bold text-primary">Rs {Number(hostel.rent).toLocaleString()}</span>
                <span className="text-sm text-gray-500">per month</span>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4">About this hostel</h2>
              <p className="text-gray-700 text-sm leading-relaxed">{String(hostel.description)}</p>
            </div>
            <div className="bg-white rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {amenityList(amenities.join(", ")).map((item) => (
                  <span key={item} className="px-3 py-1 rounded-full bg-gray-100 text-sm text-gray-700">{item}</span>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4">Reviews & Ratings</h2>
              <div className="flex items-center space-x-4 mb-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900">{reviews.length ? rating.toFixed(1) : "—"}</div>
                  <div className="text-sm text-gray-600 mt-1">{reviews.length ? `${reviews.length} reviews` : "No ratings yet"}</div>
                </div>
                <StarIcon className="w-5 h-5 text-yellow-500" />
              </div>
              {reviews.length === 0 ? <p className="text-gray-600">No reviews yet. Be the first to share your experience!</p> : null}
              {reviews.map((item, index) => (
                <p key={index} className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg mb-2">{item.comment}</p>
              ))}
              <form onSubmit={review} className="space-y-3 mt-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <input name="cleanliness" type="number" min="1" max="5" defaultValue="5" className="h-10 rounded-md border px-3" />
                  <input name="food" type="number" min="1" max="5" defaultValue="5" className="h-10 rounded-md border px-3" />
                  <input name="security" type="number" min="1" max="5" defaultValue="5" className="h-10 rounded-md border px-3" />
                  <input name="management" type="number" min="1" max="5" defaultValue="5" className="h-10 rounded-md border px-3" />
                </div>
                <textarea name="comment" defaultValue="Clean rooms and clear charges." className="w-full rounded-md border px-3 py-2 resize-none" />
                <button type="submit" className="h-10 px-4 rounded-md bg-primary text-white">Submit review</button>
              </form>
            </div>
          </div>
          <aside className="space-y-6">
            <div className="bg-white rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4">Quick Info</h2>
              <div className="space-y-3 text-sm">
                <p className="flex justify-between"><span className="text-gray-600">Monthly Rent</span><span className="font-medium">Rs {Number(hostel.rent).toLocaleString()}</span></p>
                <p className="flex justify-between"><span className="text-gray-600">Property Type</span><span className="font-medium capitalize">{String(hostel.category)}</span></p>
                <p className="flex justify-between"><span className="text-gray-600">Gender</span><span className="font-medium capitalize">{genderLabel(String(hostel.gender_policy))}</span></p>
                <p className="flex justify-between"><span className="text-gray-600">Rating</span><span className="font-medium">{reviews.length ? rating.toFixed(1) : "No ratings yet"}</span></p>
                <p className="flex justify-between"><span className="text-gray-600">Location</span><span className="font-medium">{String(hostel.area)}</span></p>
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 space-y-3">
              <h2 className="text-lg font-semibold">Owner</h2>
              <p className="font-medium text-gray-900">{String(hostel.owner_name || "Hostel owner")}</p>
              <a href={`tel:${phone}`} className="w-full h-10 inline-flex items-center justify-center rounded-md bg-primary text-white">
                <PhoneIcon className="w-4 h-4 mr-2" />
                Call Now
              </a>
              <a href={`https://wa.me/92${phone.replace(/^0/, "")}`} className="w-full h-10 inline-flex items-center justify-center rounded-md border bg-white">
                Message on WhatsApp
              </a>
              <button type="button" className="w-full h-10 rounded-md border bg-white" onClick={() => act("inquire")}>Contact Owner</button>
              <button type="button" className="w-full h-10 rounded-md border bg-white" onClick={() => act("save")}>Save hostel</button>
              <Link href="/compare" className="w-full h-10 inline-flex items-center justify-center rounded-md border bg-white">Compare</Link>
            </div>
            <div className="bg-white rounded-xl p-6">
              <h2 className="text-lg font-semibold mb-4">Fee calculator</h2>
              <p className="text-sm text-gray-600">Electricity: PKR {String(hostel.electricity_amount)}</p>
              <p className="text-sm text-gray-600">Meals: PKR {String(hostel.meal_charge)}</p>
              <p className="font-semibold text-primary mt-2">Monthly total: PKR {String(hostel.monthly_total)}</p>
              <p className="text-sm text-gray-600 mt-2">{String(hostel.university_name)} · {String(hostel.distance_m)} m · {String(hostel.walk_min)} min walk</p>
              {rooms.map((room, index) => (
                <p key={index} className="text-sm text-gray-600">{room.room_type}: {room.capacity - room.occupied} beds free of {room.capacity}</p>
              ))}
            </div>
            <button type="button" className="text-sm text-red-600" onClick={() => setReportOpen(true)}>Report this listing</button>
            {reportOpen ? (
              <div className="bg-white rounded-xl p-4 space-y-3">
                <label className="block text-sm font-medium">Category</label>
                <select id="reason" className="w-full h-10 rounded-md border px-3 text-sm" defaultValue="Incorrect information">
                  <option>Fraud or scam</option>
                  <option>Duplicate listing</option>
                  <option>Incorrect information</option>
                  <option>Spam</option>
                  <option>Other</option>
                </select>
                <button
                  type="button"
                  className="h-10 px-4 rounded-md bg-primary text-white"
                  onClick={() => {
                    const reason = (document.getElementById("reason") as HTMLSelectElement).value;
                    act("report", { reason });
                    setReportOpen(false);
                  }}
                >
                  Submit report
                </button>
              </div>
            ) : null}
            {message ? <p className="text-sm text-gray-700">{message}</p> : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
