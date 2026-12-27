"use client";

import { FormEvent, useState } from "react";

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
    window.location.href = "/home";
  }

  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Student OTP</h1>
      <form className="card" onSubmit={send}>
        <label>Phone</label>
        <input value={phone} onChange={(event) => setPhone(event.target.value)} />
        <button type="submit">Send OTP</button>
      </form>
      {demo ? <p className="card">Demo OTP: {demo}</p> : null}
      <form className="card" onSubmit={verify}>
        <label>Name</label>
        <input name="name" defaultValue="Ayesha Khan" />
        <label>OTP code</label>
        <input name="code" />
        {error ? <p className="alert">{error}</p> : null}
        <button type="submit">Verify and continue</button>
      </form>
    </main>
  );
}
