"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/AppShell";

export default function OtpPage() {
  const [phone, setPhone] = useState("03001234567");
  const [demo, setDemo] = useState("");
  const [error, setError] = useState("");

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const data = await response.json();
    setDemo(data.demoOtp || "");
    setError(data.error || "");
  }

  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, code: form.get("code"), name: form.get("name") }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "OTP failed");
      return;
    }
    window.location.href = "/";
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center justify-center mb-8"><BrandMark /></Link>
        <div className="card-elevated rounded-lg border bg-white p-6 space-y-4">
          <h1 className="text-2xl font-bold text-gray-900 text-center">Student OTP</h1>
          <form onSubmit={send} className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <input value={phone} onChange={(event) => setPhone(event.target.value)} className="flex h-10 w-full rounded-md border px-3 text-sm" />
            <button type="submit" className="w-full h-10 rounded-md bg-primary text-white">Send OTP</button>
          </form>
          {demo ? <p className="text-sm text-gray-700 bg-gray-50 rounded-md p-3">Demo OTP: {demo}</p> : null}
          <form onSubmit={verify} className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">Name</label>
            <input name="name" defaultValue="Ayesha Khan" className="flex h-10 w-full rounded-md border px-3 text-sm" />
            <label className="block text-sm font-medium text-gray-700">OTP code</label>
            <input name="code" className="flex h-10 w-full rounded-md border px-3 text-sm" />
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button type="submit" className="w-full h-10 rounded-md bg-primary text-white">Verify and continue</button>
          </form>
        </div>
      </div>
    </div>
  );
}
