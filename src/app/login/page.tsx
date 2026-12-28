"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { BrandMark } from "@/components/AppShell";
import { EyeIcon, LockIcon, LogInIcon, MailIcon } from "@/components/icons";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mfaNeeded, setMfaNeeded] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
        mfa: form.get("mfa"),
      }),
    });
    const data = await response.json();
    setBusy(false);
    if (!response.ok) {
      if (data.mfaRequired) setMfaNeeded(true);
      setError(data.error || "Invalid email or password.");
      return;
    }
    if (data.role === "owner") window.location.href = "/owner";
    else if (data.role === "auditor") window.location.href = "/auditor";
    else if (data.role === "liaison") window.location.href = "/liaison";
    else if (data.role === "admin") window.location.href = "/admin";
    else window.location.href = "/";
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center justify-center space-x-2 mb-8">
          <BrandMark />
        </Link>
        <div className="card-elevated rounded-lg border bg-white shadow-sm">
          <div className="flex flex-col space-y-1.5 p-6 text-center">
            <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
            <p className="text-gray-600 mt-2">Sign in to your account to continue</p>
          </div>
          <div className="p-6 pt-0 space-y-6">
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <div className="relative">
                  <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input name="email" type="email" placeholder="Enter your email" required className="flex h-10 w-full rounded-md border border-gray-200 bg-white pl-10 pr-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <div className="relative">
                  <LockIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input name="password" type={show ? "text" : "password"} placeholder="Enter your password" required className="flex h-10 w-full rounded-md border border-gray-200 bg-white pl-10 pr-12 py-2 text-sm" />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 bg-transparent p-0">
                    <EyeIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
              {mfaNeeded ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Admin MFA</label>
                  <input name="mfa" placeholder="123456" className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm" />
                </div>
              ) : (
                <input type="hidden" name="mfa" value="" />
              )}
              <div className="flex items-center justify-between">
                <label className="flex items-center">
                  <input type="checkbox" className="rounded border-gray-300 text-primary" />
                  <span className="ml-2 text-sm text-gray-600">Remember me</span>
                </label>
                <Link href="/forgot" className="text-sm text-primary hover:text-primary/80">Forgot password?</Link>
              </div>
              {error ? <p className="text-sm text-red-600">{error}</p> : null}
              <button type="submit" disabled={busy} className="w-full h-11 inline-flex items-center justify-center rounded-md bg-primary text-white font-medium shadow-lg">
                <LogInIcon className="w-5 h-5 mr-2" />
                {busy ? "Signing in..." : "Sign In"}
              </button>
            </form>
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or continue with</span>
              </div>
            </div>
            <button type="button" className="w-full h-11 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-800" onClick={() => setError("Google login is a demo in this course build. Use email or student OTP.")}>
              Continue with Google
            </button>
            <p className="text-center text-sm">
              <Link href="/otp" className="text-primary font-medium">Student phone OTP</Link>
            </p>
            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600">
                Don&apos;t have an account?{" "}
                <Link href="/signup" className="text-primary hover:text-primary/80 font-medium">Sign up here</Link>
              </p>
              <p className="text-xs text-gray-500">
                By signing in, you agree to our{" "}
                <Link href="/terms" className="text-primary hover:text-primary/80">Terms & Conditions</Link>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
