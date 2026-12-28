"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { HeartIcon, LayoutIcon, LogOutIcon, SettingsIcon, UserIcon } from "@/components/icons";

type User = { name: string; role: string; phone: string | null; email?: string | null };

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetch("/api/auth/me").then((response) => response.json()).then((data) => setUser(data.user));
  }, []);

  async function logout() {
    await fetch("/api/auth/me", { method: "DELETE" });
    window.location.href = "/login";
  }

  const links = [
    { href: "/settings", title: "Edit Profile", text: "Update your personal info and avatar", icon: UserIcon },
    { href: "/dashboard", title: "Dashboard", text: "View your listings and stats", icon: LayoutIcon },
    { href: "/liked-hostels", title: "Saved Hostels", text: "Browse the hostels you liked", icon: HeartIcon },
    { href: "/bookings", title: "My bookings", text: "Track inquiry and booking status", icon: LayoutIcon },
    { href: "/notifications", title: "Notifications", text: "See booking and listing updates", icon: ChatMark },
    { href: "/settings", title: "Settings", text: "Manage app preferences", icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-24 md:pb-8">
      <div className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 w-full">
        <div className="rounded-lg border bg-white shadow-sm">
          <div className="p-6">
            <h1 className="text-2xl font-semibold">Profile</h1>
          </div>
          <div className="p-6 pt-0 flex items-center space-x-4">
            <div className="h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center text-xl font-semibold">
              {(user?.name || "U").slice(0, 1).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <div className="text-lg font-semibold">{user ? user.name : "Not signed in"}</div>
              <div className="text-gray-600 text-sm mt-1">{user ? `${user.role}${user.phone ? ` · ${user.phone}` : ""}` : "Login to manage your account"}</div>
            </div>
          </div>
        </div>
        {user ? (
          <div className="space-y-3">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <Link key={item.title} href={item.href} className="flex items-center justify-between rounded-lg border bg-white p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-primary" />
                    <div>
                      <div className="font-semibold">{item.title}</div>
                      <div className="text-sm text-gray-500">{item.text}</div>
                    </div>
                  </div>
                  <span className="text-gray-400">›</span>
                </Link>
              );
            })}
          </div>
        ) : (
          <Link href="/login" className="inline-flex h-10 items-center rounded-md px-4 bg-primary text-white">Login</Link>
        )}
      </div>
      {user ? (
        <div className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto w-full pb-8">
          <button type="button" className="w-full h-10 rounded-md bg-red-600 text-white inline-flex items-center justify-center" onClick={logout}>
            <LogOutIcon className="w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}

function ChatMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 12a8 8 0 0 1-8 8H7l-4 3V12a8 8 0 1 1 18 0Z" />
    </svg>
  );
}
