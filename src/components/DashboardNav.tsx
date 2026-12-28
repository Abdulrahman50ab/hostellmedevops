"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const linksByRole: Record<string, Array<[string, string]>> = {
  owner: [
    ["/owner", "Dashboard"],
    ["/owner/properties", "Listings"],
    ["/owner/bookings", "Bookings"],
    ["/owner/dues", "Dues"],
    ["/owner/reviews", "Reviews"],
    ["/owner/analytics", "Analytics"],
    ["/owner/subscription", "Premium"],
    ["/add-hostel", "Add Listing"],
  ],
  admin: [
    ["/admin", "Verification"],
    ["/admin/audits", "Audits"],
    ["/admin/listings", "Listings"],
    ["/admin/users", "Users"],
    ["/admin/logs", "Logs"],
  ],
  auditor: [["/auditor", "Assigned audits"]],
  liaison: [
    ["/liaison", "Demand"],
    ["/liaison/safety", "Safety"],
    ["/liaison/reports", "Reports"],
  ],
};

export function DashboardNav({ role, title, subtitle }: { role: string; title: string; subtitle: string }) {
  const path = usePathname();
  const links = linksByRole[role] || [];
  return (
    <div className="mb-8">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">{role === "admin" ? "Platform owner" : role === "owner" ? "Hostel owner" : role}</p>
          <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
          <p className="text-gray-600 mt-1">{subtitle}</p>
        </div>
        <button
          type="button"
          className="secondary inline-flex h-10 items-center rounded-md px-4 text-sm font-medium"
          onClick={async () => {
            await fetch("/api/auth/me", { method: "DELETE" });
            window.location.href = "/login";
          }}
        >
          Switch account
        </button>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {links.map(([href, label]) => {
          const active = path === href;
          return (
            <Link
              key={href}
              href={href}
              className={`inline-flex h-10 items-center rounded-md px-4 text-sm font-medium ${
                active ? "bg-primary text-white" : "border border-gray-200 bg-white text-gray-700 hover:text-primary"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function StatusPill({ status }: { status: string }) {
  const value = status.toLowerCase();
  const tone =
    value.includes("verified") || value.includes("approved") || value.includes("active") || value.includes("pass") || value.includes("featured")
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : value.includes("reject") || value.includes("fail") || value.includes("suspend") || value.includes("declin")
        ? "bg-red-50 text-red-700 border-red-200"
        : value.includes("pending") || value.includes("audit") || value.includes("wait")
          ? "bg-amber-50 text-amber-700 border-amber-200"
          : "bg-gray-50 text-gray-700 border-gray-200";
  return <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${tone}`}>{status}</span>;
}
