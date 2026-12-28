"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ChatIcon,
  HomeIcon,
  LayoutIcon,
  LogOutIcon,
  MapPinIcon,
  PhoneIcon,
  PlusIcon,
  SearchIcon,
  UserIcon,
} from "@/components/icons";

type User = { id: number; name: string; role: string; email?: string | null };

const desktopLinks = [
  { name: "Home", href: "/", icon: HomeIcon },
  { name: "Search", href: "/search", icon: SearchIcon },
  { name: "Chats", href: "/chats", icon: ChatIcon },
  { name: "Add Listing", href: "/add-hostel", icon: PlusIcon },
  { name: "Dashboard", href: "/dashboard", icon: LayoutIcon },
  { name: "Premium", href: "/get-premium", icon: StarMark },
];

const mobileLinks = [
  { name: "Home", href: "/", icon: HomeIcon },
  { name: "Search", href: "/search", icon: SearchIcon },
  { name: "Add", href: "/add-hostel", icon: PlusIcon },
  { name: "Chats", href: "/chats", icon: ChatIcon },
  { name: "Profile", href: "/profile", icon: UserIcon },
];

function StarMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.8 6.6 19.5l1.2-6L3.3 9.3l6.1-.7L12 3Z" />
    </svg>
  );
}

function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const box = size === "lg" ? "w-12 h-12 rounded-xl" : "w-8 h-8 rounded-lg";
  const icon = size === "lg" ? "w-7 h-7" : "w-5 h-5";
  return (
    <span className="flex items-center space-x-2">
      <span className={`${box} bg-primary flex items-center justify-center`}>
        <HomeIcon className={`${icon} text-white`} />
      </span>
      <span className={`${size === "lg" ? "text-2xl" : "text-xl"} font-bold text-gray-900`}>HostellMe</span>
    </span>
  );
}

export function BrandMark() {
  return <Logo size="lg" />;
}

export function AppShell({ children, chrome = true }: { children: ReactNode; chrome?: boolean }) {
  const path = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [menu, setMenu] = useState(false);
  const hideBottom = path.startsWith("/chats/");
  const hideChrome = !chrome || path === "/login" || path === "/signup" || path === "/signin" || path === "/otp" || path === "/forgot";

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => setUser(data.user || null))
      .catch(() => setUser(null))
      .finally(() => setAuthReady(true));
  }, [path]);

  async function logout() {
    await fetch("/api/auth/me", { method: "DELETE" });
    window.location.href = "/login";
  }

  function active(href: string) {
    if (href === "/") return path === "/" || path === "/home";
    return path === href || path.startsWith(`${href}/`);
  }

  if (hideChrome) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="bg-white drop-shadow-md border-b fixed top-0 left-0 right-0 w-full z-40 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center space-x-2">
              <Logo />
            </Link>
            <nav className="hidden md:flex items-center space-x-1">
              {desktopLinks.map((item) => {
                const Icon = item.icon;
                const on = active(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`relative flex items-center space-x-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      on ? "bg-primary text-white" : "text-gray-600 hover:text-primary hover:bg-accent"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="hidden md:flex items-center space-x-3">
              {user ? (
                <div className="relative">
                  <button
                    type="button"
                    className="relative h-10 w-10 rounded-full bg-primary text-white font-semibold"
                    onClick={() => setMenu((value) => !value)}
                  >
                    {user.name.slice(0, 1).toUpperCase()}
                  </button>
                  {menu ? (
                    <div className="absolute right-0 mt-2 w-56 rounded-md border bg-white shadow-lg p-2">
                      <p className="px-2 py-1 font-medium">{user.name}</p>
                      <p className="px-2 pb-2 text-sm text-gray-500">{user.role}</p>
                      <Link href="/profile" className="block px-2 py-2 text-sm hover:bg-accent rounded-md" onClick={() => setMenu(false)}>
                        Profile
                      </Link>
                      <Link href="/liked-hostels" className="block px-2 py-2 text-sm hover:bg-accent rounded-md" onClick={() => setMenu(false)}>
                        Saved Hostels
                      </Link>
                      <button type="button" className="w-full text-left px-2 py-2 text-sm text-red-600" onClick={logout}>
                        <span className="inline-flex items-center gap-2">
                          <LogOutIcon className="w-4 h-4" />
                          Logout
                        </span>
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : (
                <>
                  <Link href="/login" className="text-sm font-medium text-gray-700 hover:text-primary">
                    Login
                  </Link>
                  <Link href="/signup" className="inline-flex items-center h-9 rounded-md px-3 bg-primary text-white text-sm font-medium">
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="sticky top-0 bg-white/95 backdrop-blur border-b z-40 md:hidden">
        <div className="px-4 h-14 flex items-center justify-between">
          {path === "/search" ? (
            <div className="flex items-center space-x-2">
              <SearchIcon className="w-5 h-5 text-primary" />
              <span className="text-base font-semibold text-gray-900">Search Results</span>
            </div>
          ) : (
            <Link href="/" className="flex items-center space-x-2">
              <span className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <HomeIcon className="w-5 h-5 text-white" />
              </span>
              <span className="text-lg font-bold text-gray-900">HostellMe</span>
            </Link>
          )}
          <Link href={!authReady || user ? "/profile" : "/login"} className="text-sm font-medium text-primary">
            {user ? "Profile" : "Login"}
          </Link>
        </div>
      </div>

      <main className="flex-1 md:pt-16">{children}</main>

      <footer className="bg-gray-50 border-t hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <span className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <HomeIcon className="w-5 h-5 text-white" />
                </span>
                <span className="text-xl font-bold text-gray-900">HostellMe</span>
              </div>
              <p className="text-gray-600 mb-4 max-w-md">
                Find your perfect accommodation. Clean, affordable, and safe living spaces designed for your comfort and success.
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link href="/" className="text-gray-600 hover:text-primary transition-colors">Home</Link></li>
                <li><Link href="/search" className="text-gray-600 hover:text-primary transition-colors">Search Hostels</Link></li>
                <li><Link href="/faq" className="text-gray-600 hover:text-primary transition-colors">FAQ</Link></li>
                <li><Link href="/add-hostel" className="text-gray-600 hover:text-primary transition-colors">Add your Listing</Link></li>
                <li><Link href="/dashboard" className="text-gray-600 hover:text-primary transition-colors">Dashboard</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Contact</h3>
              <ul className="space-y-2">
                <li className="flex items-center space-x-2 text-gray-600"><MapPinIcon className="w-4 h-4" /><span>Lahore, Pakistan</span></li>
                <li className="flex items-center space-x-2 text-gray-600"><PhoneIcon className="w-4 h-4" /><span>+92-318-7844-077</span></li>
                <li className="flex items-center space-x-2 text-gray-600"><span>contact@hostellme.com</span></li>
              </ul>
            </div>
          </div>
        </div>
      </footer>

      {hideBottom ? null : (
        <nav className="fixed bottom-0 left-0 right-0 h-16 border-t bg-white/95 backdrop-blur z-50 md:hidden">
          <ul className="grid grid-cols-5 h-full">
            {mobileLinks.map((item) => {
              const Icon = item.icon;
              const href = authReady && (item.name === "Profile" || item.name === "Add") && !user ? "/login" : item.href;
              const on = active(item.href);
              return (
                <li key={item.name}>
                  <Link
                    href={href}
                    className={`relative flex flex-col items-center justify-center h-full min-h-[44px] text-xs font-medium transition-colors px-2 py-1 ${
                      on ? "text-primary" : "text-gray-500"
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-1" />
                    <span className="leading-tight text-center">{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}
