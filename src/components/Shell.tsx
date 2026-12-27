"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function StudentNav() {
  const path = usePathname();
  const items = [
    ["/home", "Home"],
    ["/search", "Search"],
    ["/saved", "Saved"],
    ["/chats", "Chats"],
    ["/profile", "Profile"],
  ];
  return (
    <nav className="bottom-nav">
      {items.map(([href, label]) => (
        <Link key={href} href={href} style={{ color: path === href ? "#f2765a" : "#1f2933", fontWeight: 700 }}>
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function StaffNav({ role }: { role: string }) {
  const links =
    role === "owner"
      ? [["/owner", "Dashboard"], ["/owner/properties", "Properties"], ["/owner/bookings", "Bookings"], ["/owner/dues", "Dues"], ["/owner/reviews", "Reviews"], ["/owner/analytics", "Analytics"], ["/owner/subscription", "Plan"]]
      : role === "auditor"
        ? [["/auditor", "Audits"]]
        : role === "liaison"
          ? [["/liaison", "Demand"], ["/liaison/safety", "Safety"], ["/liaison/reports", "Reports"]]
          : [["/admin", "Dashboard"], ["/admin/audits", "Audits"], ["/admin/users", "Users"], ["/admin/listings", "Listings"], ["/admin/logs", "Logs"]];
  return (
    <div className="row" style={{ marginBottom: 16 }}>
      {links.map(([href, label]) => (
        <Link key={href} className="button secondary" href={href}>{label}</Link>
      ))}
      <Link className="button secondary" href="/signin">Sign out</Link>
    </div>
  );
}
