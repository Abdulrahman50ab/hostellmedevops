"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function SignInPage() {
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
    if (!response.ok) {
      setError(data.error || "Sign in failed");
      return;
    }
    if (data.role === "owner") window.location.href = "/owner";
    else if (data.role === "auditor") window.location.href = "/auditor";
    else if (data.role === "liaison") window.location.href = "/liaison";
    else if (data.role === "admin") window.location.href = "/admin";
    else window.location.href = "/home";
  }

  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Sign in</h1>
      <form className="card" onSubmit={onSubmit}>
        <label>Email</label>
        <input name="email" type="email" defaultValue="owner@hostellme.local" />
        <label>Password</label>
        <input name="password" type={show ? "text" : "password"} defaultValue="HostellMe@123" />
        <button className="secondary" type="button" onClick={() => setShow(!show)}>{show ? "Hide password" : "Show password"}</button>
        <label>Admin MFA</label>
        <input name="mfa" placeholder="123456 for admin" />
        <label><input type="checkbox" style={{ width: "auto" }} /> Remember me</label>
        {error ? <p className="alert">{error}</p> : null}
        <button type="submit">Sign in</button>
      </form>
      <p><Link href="/forgot">Forgot password</Link></p>
      <p><Link href="/otp">Student phone OTP</Link></p>
      <p><Link href="/signup">Create an account</Link></p>
      <p className="muted">Google login is a demo in this course build. Use email or phone OTP.</p>
      <p className="muted">By continuing you accept the HostellMe terms and conditions.</p>
    </main>
  );
}
