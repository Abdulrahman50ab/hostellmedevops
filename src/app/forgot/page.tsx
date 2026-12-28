"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/AppShell";

export default function ForgotPage() {
  const [message, setMessage] = useState("");
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    });
    const data = await response.json();
    setMessage(data.error || "Password updated. You can sign in.");
  }
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center justify-center mb-8"><BrandMark /></Link>
        <form onSubmit={onSubmit} className="card-elevated rounded-lg border bg-white p-6 space-y-4">
          <h1 className="text-2xl font-bold text-gray-900 text-center">Reset your password</h1>
          <input name="email" type="email" required placeholder="Enter your email" className="flex h-10 w-full rounded-md border px-3 text-sm" />
          <input name="password" type="password" required placeholder="New password" className="flex h-10 w-full rounded-md border px-3 text-sm" />
          <button type="submit" className="w-full h-10 rounded-md bg-primary text-white">Reset password</button>
          {message ? <p className="text-sm text-gray-700">{message}</p> : null}
          <p className="text-center text-sm"><Link href="/login" className="text-primary">Back to login</Link></p>
        </form>
      </div>
    </div>
  );
}
