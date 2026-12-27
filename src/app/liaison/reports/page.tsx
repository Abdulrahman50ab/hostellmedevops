"use client";

import { useEffect, useState } from "react";
import { StaffNav } from "@/components/Shell";

export default function LiaisonReportsPage() {
  const [demand, setDemand] = useState(0);
  const [safety, setSafety] = useState(0);
  useEffect(() => {
    fetch("/api/staff?view=demand").then((response) => response.json()).then((data) => setDemand((data.items || []).length));
    fetch("/api/staff?view=safety").then((response) => response.json()).then((data) => setSafety((data.items || []).length));
  }, []);
  return (
    <main className="wrap">
      <p className="brand">HostellMe Liaison</p>
      <h1>Reports</h1>
      <StaffNav role="liaison" />
      <section className="card">
        <p>Housing demand reports: {demand}</p>
        <p>Safety reports: {safety}</p>
      </section>
    </main>
  );
}
