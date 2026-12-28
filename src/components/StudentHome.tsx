"use client";

import Link from "next/link";
import { useState } from "react";
import { HostelCard } from "@/components/HostelCard";
import { SearchBar } from "@/components/SearchBar";
import { ArrowRightIcon, BuildingIcon, ChatIcon, LayersIcon, UsersIcon } from "@/components/icons";
import type { HostelCardData } from "@/lib/listingView";

const about = [
  { icon: BuildingIcon, title: "Easy Discovery", description: "Search and explore hostels, rooms, and flats in one simple platform." },
  { icon: ChatIcon, title: "Direct Connection", description: "Get in touch with property owners instantly through our platform." },
  { icon: LayersIcon, title: "Multiple Options", description: "Browse a wide variety of accommodations that match your budget and needs." },
  { icon: UsersIcon, title: "Student Community", description: "See ratings and feedback from other students before making a decision." },
];

export function StudentHome({ hostels }: { hostels: HostelCardData[] }) {
  const [visible, setVisible] = useState(15);
  const notice = "Welcome to HostellMe, your new go-to platform for finding perfect accommodations";

  return (
    <div className="min-h-screen">
      <div className="w-full block md:hidden" style={{ backgroundColor: "#f2765a" }}>
        <div className="marquee-container">
          <div className="marquee-track" role="marquee" aria-label="Notice from HostellMe">
            <div className="marquee-group">
              <span className="marquee-item">{notice}</span>
              <span className="marquee-item">{notice}</span>
              <span className="marquee-item">{notice}</span>
              <span className="marquee-item">{notice}</span>
            </div>
            <div className="marquee-group" aria-hidden="true">
              <span className="marquee-item">{notice}</span>
              <span className="marquee-item">{notice}</span>
              <span className="marquee-item">{notice}</span>
              <span className="marquee-item">{notice}</span>
            </div>
          </div>
        </div>
      </div>

      <section className="relative min-h-[95vh] items-center justify-center overflow-hidden hidden md:flex">
        <div
          className="bg-[#f2765a] absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url(/hero-hostel.jpg)" }}
        >
          <div className="absolute inset-0 bg-black/40" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-up">
            <h1 className="text-hero text-white mb-6">
              Find Your Perfect
              <span className="block text-primary-glow">Student Hostel</span>
            </h1>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              HostellMe is a student-focused rental platform that connects students with verified hostels, rooms, and apartments
            </p>
            <SearchBar variant="hero" />
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link href="/search" className="inline-flex items-center h-14 rounded-xl px-8 bg-primary text-white font-medium shadow-lg">
                Explore All Hostels
                <ArrowRightIcon className="w-5 h-5 ml-2" />
              </Link>
              <Link href="/add-hostel" className="inline-flex items-center h-14 rounded-xl px-8 border-2 border-white text-white bg-white/10 font-medium">
                Add your Listing
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-gray-50 hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-section text-gray-900 mb-4">About HostellMe</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">We make finding the perfect student accommodation simple, safe, and stress-free.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {about.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                  <p className="text-gray-600">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="hidden md:block w-full bg-gray-100 border border-dashed border-gray-300 rounded-lg h-[100px] flex items-center justify-center">
            <span className="text-gray-500 text-sm font-medium">Desktop Ad Slot 1</span>
          </div>
        </div>
      </div>

      <section className="py-6 md:py-16 pb-24 md:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4 flex items-center gap-2 w-full md:hidden">
            <Link href="/search?category=hostel" className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-sm rounded-sm bg-white text-gray-800 border border-gray-200 shadow-sm">Hostels</Link>
            <Link href="/search?category=room" className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-sm rounded-sm bg-white text-gray-800 border border-gray-200 shadow-sm">Rooms</Link>
            <Link href="/search?category=flat" className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 text-sm rounded-sm bg-white text-gray-800 border border-gray-200 shadow-sm">Flats</Link>
          </div>
          <div className="mb-6 md:mb-12">
            <h2 className="text-xl md:text-section text-gray-900 font-semibold mb-1 md:mb-2">Latest Hostels</h2>
            <p className="text-sm md:text-gray-600">Recently added accommodations for students</p>
          </div>
          {hostels.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Hostels Available</h3>
              <p className="text-gray-600 mb-6">Be the first to add listing and help students find their perfect accommodation.</p>
              <Link href="/add-hostel" className="inline-flex items-center h-10 rounded-md px-4 bg-primary text-white">Add your Listing</Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8">
                {hostels.slice(0, visible).flatMap((hostel, index) => {
                  const card = (
                    <div key={hostel.id} className="animate-scale-in" style={{ animationDelay: `${index * 0.1}s` }}>
                      <HostelCard hostel={hostel} />
                    </div>
                  );
                  if ((index + 1) % 6 !== 0) return [card];
                  return [
                    card,
                    <div key={`ad-${hostel.id}`} className="col-span-1 md:col-span-2 lg:col-span-3">
                      <div className="w-full bg-gray-100 border border-dashed border-gray-300 rounded-lg h-[100px] flex items-center justify-center">
                        <span className="text-gray-500 text-sm font-medium">Ad Banner after 6 listings</span>
                      </div>
                    </div>,
                  ];
                })}
              </div>
              <div className="mt-8 text-center">
                {visible < hostels.length ? (
                  <button type="button" className="inline-flex items-center h-10 rounded-md px-4 border-2 border-primary text-primary" onClick={() => setVisible((value) => value + 15)}>
                    Show more
                  </button>
                ) : (
                  <div className="text-gray-600">End of list</div>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="py-16 hero-gradient hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-section text-white mb-4">Ready to Find Your New Home?</h2>
          <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">Join thousands of students who have found their perfect accommodation through HostellMe.</p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link href="/search" className="inline-flex items-center h-14 rounded-xl px-8 bg-white text-primary font-medium">Start Searching</Link>
            <Link href="/add-hostel" className="inline-flex items-center h-14 rounded-xl px-8 border-2 border-white text-white font-medium">List Your Property</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
