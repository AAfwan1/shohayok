
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  FiArrowLeft,
  FiCalendar,
  FiClock,
  FiMapPin,
  FiUsers,
  FiHeart,
  FiCheck,
  FiShare2,
  FiArrowUpRight,
} from "react-icons/fi";

const event = {
  title: "Community Food Distribution",
  category: "Community Service",
  description:
    "Join us for a meaningful day of community service as we come together to distribute food packages to families who need support. Every helping hand makes a difference, and your participation can help bring hope to our community.\n\nOur volunteers will help organize food packages, manage distribution, and assist families throughout the event. Whether you can volunteer for the entire day or just a few hours, your contribution will be valuable.\n\nWe welcome students, professionals, and anyone who wants to make a positive impact. Bring your friends and become part of something meaningful.",
  image:
    "https://images.unsplash.com/photo-1593113598332-cd288d649433?q=80&w=1600&auto=format&fit=crop",
  date: "December 15, 2026",
  time: "10:00 AM – 2:00 PM",
  location: "Dhanmondi, Dhaka, Bangladesh",
  attendees: 48,
  organizer: "Shohayok Community Team",
  organizerImage:
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
};

export default function EventDetailsPage() {
  const [isInterested, setIsInterested] = useState(false);
  const [showMessage, setShowMessage] = useState(false);

  const handleInterest = () => {
    setIsInterested((current) => !current);
    setShowMessage(true);
  };

  const handleShare = async () => {
    const shareData = {
      title: event.title,
      text: `Join this community event: ${event.title}`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.url);
        setShowMessage(true);
      }
    } catch {
      // Sharing was cancelled or unavailable.
    }
  };

  return (
    <div className="container-shell py-8">
      {/* BACK */}
      <Link
        href="/events"
        className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-[#176b45] transition hover:text-[#c9434b]"
      >
        <FiArrowLeft />
        Back to Events
      </Link>

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
        {/* MAIN CONTENT */}
        <main className="min-w-0">
          <div className="relative h-[260px] overflow-hidden rounded-2xl sm:h-[380px]">
            <Image
              src={event.image}
              alt={event.title}
              fill
              priority
              unoptimized
              className="object-cover"
            />
            <span className="absolute left-5 top-5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#176b45]">
              Event
            </span>
          </div>

          <div className="mt-6">
            <span className="text-xs font-black uppercase tracking-widest text-[#c9434b]">
              {event.category}
            </span>

            <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight text-[#153b29] md:text-4xl">
              {event.title}
            </h1>

            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#748078]">
              <span className="flex items-center gap-2">
                <FiCalendar className="text-[#176b45]" />
                {event.date}
              </span>
              <span className="flex items-center gap-2">
                <FiClock className="text-[#176b45]" />
                {event.time}
              </span>
              <span className="flex items-center gap-2">
                <FiMapPin className="text-[#176b45]" />
                {event.location}
              </span>
            </div>
          </div>

          {/* ABOUT */}
          <section className="mt-9 border-t border-[#e9eee8] pt-7">
            <h2 className="text-xl font-black text-[#153b29]">
              About This Event
            </h2>

            <div className="mt-4 space-y-4 text-sm leading-7 text-[#66736a]">
              {event.description.split("\n\n").map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          </section>

          {/* ORGANIZER */}
          <section className="mt-9 border-t border-[#e9eee8] pt-7">
            <h2 className="text-xl font-black text-[#153b29]">
              Organized By
            </h2>

            <div className="mt-4 flex items-center gap-3">
              <div className="relative h-12 w-12 overflow-hidden rounded-full">
                <Image
                  src={event.organizerImage}
                  alt={event.organizer}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>

              <div>
                <p className="font-extrabold text-[#153b29]">
                  {event.organizer}
                </p>
                <p className="mt-1 text-xs text-[#748078]">
                  Event Organizer
                </p>
              </div>
            </div>
          </section>
        </main>

        {/* EVENT SIDEBAR */}
        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-[#e8eee7] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-black text-[#153b29]">
              Event Information
            </h2>

            <div className="mt-5 space-y-5">
              <div className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ed] text-[#176b45]">
                  <FiCalendar size={18} />
                </div>
                <div>
                  <p className="text-xs text-[#89938c]">Date</p>
                  <p className="mt-1 text-sm font-bold text-[#153b29]">
                    {event.date}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ed] text-[#176b45]">
                  <FiClock size={18} />
                </div>
                <div>
                  <p className="text-xs text-[#89938c]">Time</p>
                  <p className="mt-1 text-sm font-bold text-[#153b29]">
                    {event.time}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ed] text-[#176b45]">
                  <FiMapPin size={18} />
                </div>
                <div>
                  <p className="text-xs text-[#89938c]">Location</p>
                  <p className="mt-1 text-sm font-bold text-[#153b29]">
                    {event.location}
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ed] text-[#176b45]">
                  <FiUsers size={18} />
                </div>
                <div>
                  <p className="text-xs text-[#89938c]">Participants</p>
                  <p className="mt-1 text-sm font-bold text-[#153b29]">
                    {event.attendees} people interested
                  </p>
                </div>
              </div>
            </div>

            <div className="my-6 border-t border-[#edf0ec]" />

            <button
              type="button"
              onClick={handleInterest}
              aria-pressed={isInterested}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-extrabold transition ${
                isInterested
                  ? "border border-[#176b45] bg-[#edf4ed] !text-[#176b45]"
                  : "bg-[#176b45] !text-white hover:bg-[#125638]"
              }`}
            >
              {isInterested ? (
                <>
                  <FiCheck size={17} />
                  Interested
                </>
              ) : (
                <>
                  <FiHeart size={17} className="!text-white" />
                  <span className="!text-white">I'm Interested</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[#dce7dd] bg-white px-4 py-3.5 text-sm font-bold text-[#176b45] transition hover:bg-[#f3f8f3]"
            >
              <FiShare2 />
              Share Event
              <FiArrowUpRight />
            </button>

            {showMessage && (
              <p className="mt-3 text-center text-xs text-[#176b45]">
                {isInterested
                  ? "You're marked as interested!"
                  : "Interest removed."}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
