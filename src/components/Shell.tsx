"use client";

import { DashboardNav } from "@/components/DashboardNav";

export function StudentNav() {
  return null;
}

export function StaffNav({ role }: { role: string }) {
  const copy =
    role === "owner"
      ? ["Owner dashboard", "Manage your listings, bookings, and student requests."]
      : role === "auditor"
        ? ["Auditor dashboard", "Complete on-site verification for assigned hostels."]
        : role === "liaison"
          ? ["Campus liaison", "Record housing demand and safety reports."]
          : ["Admin panel", "Verify hostel listings uploaded by hostel owners."];
  return <DashboardNav role={role} title={copy[0]} subtitle={copy[1]} />;
}
