"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/AppShell";
import { EyeIcon, LockIcon, MailIcon, PhoneIcon, UserIcon } from "@/components/icons";
import { LAHORE_AREAS } from "@/lib/listingView";

export default function SignUpPage() {
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [city, setCity] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirm")) {
      setError("Passwords do not match");
      return;
    }
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        role: form.get("role"),
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        password: form.get("password"),
        cnic: form.get("cnic"),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error || "Sign up failed");
      return;
    }
    window.location.href = data.role === "owner" ? "/owner" : "/";
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center justify-center space-x-2 mb-8">
          <BrandMark />
        </Link>
        <div className="card-elevated rounded-lg border bg-white shadow-sm">
          <div className="p-6 text-center">
            <h1 className="text-2xl font-bold text-gray-900">Create Your Account</h1>
            <p className="text-gray-600 mt-2">Join thousands of students finding perfect hostels</p>
          </div>
          <form onSubmit={onSubmit} className="p-6 pt-0 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input name="name" required placeholder="Enter your full name" className="flex h-10 w-full rounded-md border border-gray-200 bg-white pl-10 pr-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
              <div className="relative">
                <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input name="email" type="email" required placeholder="Enter your email" className="flex h-10 w-full rounded-md border border-gray-200 bg-white pl-10 pr-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
              <div className="relative">
                <PhoneIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input name="phone" placeholder="03XXXXXXXXX" className="flex h-10 w-full rounded-md border border-gray-200 bg-white pl-10 pr-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
              <select value={city} onChange={(event) => setCity(event.target.value)} className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm">
                <option value="">Select city</option>
                <option>Lahore</option>
                <option disabled>More cities Coming soon</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Area</label>
              <select name="area" disabled={!city} className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm">
                <option value="">{city ? "Select area" : "Select a city first"}</option>
                {LAHORE_AREAS.map((area) => <option key={area}>{area}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Account type</label>
              <select name="role" defaultValue="student" className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm">
                <option value="student">Student</option>
                <option value="owner">Hostel owner</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">CNIC for owners</label>
              <input name="cnic" placeholder="35202-1234567-1" className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <div className="relative">
                <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input name="password" type={show ? "text" : "password"} required placeholder="Create a password" className="flex h-10 w-full rounded-md border border-gray-200 bg-white pl-10 pr-12 py-2 text-sm" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 bg-transparent p-0">
                  <EyeIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
              <input name="confirm" type="password" required placeholder="Confirm your password" className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm" />
            </div>
            <label className="flex items-start space-x-2">
              <input type="checkbox" required className="mt-1 rounded border-gray-300 text-primary" />
              <span className="text-sm text-gray-600">
                I agree to the <Link href="/terms" className="text-primary">Terms & Conditions</Link> and <Link href="/privacy" className="text-primary">Privacy Policy</Link>
              </span>
            </label>
            {error ? <p className="text-sm text-red-600">{error}</p> : null}
            <button type="submit" className="w-full h-11 rounded-md bg-primary text-white font-medium shadow-lg">Create Account</button>
            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-300" /></div>
              <div className="relative flex justify-center text-sm"><span className="px-2 bg-white text-gray-500">Or continue with</span></div>
            </div>
            <button type="button" className="w-full h-11 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-800" onClick={() => setError("Google login is a demo in this course build.")}>
              Continue with Google
            </button>
            <p className="text-center text-sm text-gray-600">
              Already have an account? <Link href="/login" className="text-primary font-medium">Sign in here</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
