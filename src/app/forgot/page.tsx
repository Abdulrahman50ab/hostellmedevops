"use client";

import { FormEvent, useState } from "react";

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
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Forgot password</h1>
      <form className="card" onSubmit={onSubmit}>
        <label>Email</label>
        <input name="email" type="email" required />
        <label>New password</label>
        <input name="password" type="password" required />
        <button type="submit">Reset password</button>
      </form>
      {message ? <p>{message}</p> : null}
    </main>
  );
}
