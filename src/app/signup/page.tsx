"use client";

import { FormEvent, useState } from "react";

export default function SignUpPage() {
  const [error, setError] = useState("");
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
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
    window.location.href = data.role === "owner" ? "/owner" : "/home";
  }
  return (
    <main className="wrap">
      <p className="brand">HostellMe</p>
      <h1>Sign up</h1>
      <form className="card" onSubmit={onSubmit}>
        <label>Role</label>
        <select name="role" defaultValue="student">
          <option value="student">Student</option>
          <option value="owner">Hostel owner</option>
        </select>
        <label>Name</label>
        <input name="name" required />
        <label>Email</label>
        <input name="email" type="email" required />
        <label>Phone</label>
        <input name="phone" />
        <label>Password</label>
        <input name="password" type="password" required />
        <label>CNIC for owners</label>
        <input name="cnic" placeholder="35202-1234567-1" />
        {error ? <p className="alert">{error}</p> : null}
        <button type="submit">Create account</button>
      </form>
    </main>
  );
}
