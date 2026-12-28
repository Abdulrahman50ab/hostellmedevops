"use client";

import { useEffect } from "react";

export default function DashboardPage() {
  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => {
        const role = data.user?.role;
        if (role === "owner") window.location.href = "/owner";
        else if (role === "admin") window.location.href = "/admin";
        else if (role === "auditor") window.location.href = "/auditor";
        else if (role === "liaison") window.location.href = "/liaison";
        else if (role === "student") window.location.href = "/profile";
        else window.location.href = "/login";
      });
  }, []);
  return <div className="min-h-screen bg-gray-50 flex items-center justify-center text-gray-600">Loading dashboard...</div>;
}
