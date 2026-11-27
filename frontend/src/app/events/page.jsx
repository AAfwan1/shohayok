
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  FiCalendar,
  FiMapPin,
  FiArrowUpRight,
  FiUsers,
  FiCheck,
  FiHeart,
} from "react-icons/fi";
import { events } from "@/data/mockData";

export default function EventsPage() {
  const [interestedEvents, setInterestedEvents] = useState([]);

  const toggleInterest = (eventId) => {
    setInterestedEvents((current) =>
      current.includes(eventId)
        ? current.filter((id) => id !== eventId)
        : [...current, eventId]
    );
  };

  return (
    <div className="container-shell py-10">
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => {
          const isInterested = interestedEvents.includes(event.id);

          return (
            <article
              key={event.id}
              className="card flex h-full flex-col overflow-hidden"
            >
              <div className="group relative h-[210px] overflow-hidden">
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  unoptimized
                  className="object-cover transition duration-500 group-hover:scale-105"
                />

                <div className="absolute left-4 top-4 min-w-[58px] rounded-xl bg-white p-3 text-center shadow-sm">
                  <p className="text-xl font-black leading-none text-[#176b45]">
                    {event.day}
                  </p>
                  <p className="mt-1 text-[9px] font-black uppercase tracking-widest text-[#c9434b]">
                    {event.month}
                  </p>
                </div>

                <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1.5 text-[10px] font-black text-[#176b45]">
                  Event
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#c9434b]">
                  {event.category}
                </p>

                <h2 className="mt-2 text-lg font-extrabold text-[#153b29]">
                  {event.title}
                </h2>

                {event.description && (
                  <p className="mt-2 line-clamp-4 text-xs leading-6 text-[#748078]">
                    {event.description}
                  </p>
                )}

                <div className="mt-4 space-y-3">
                  <p className="flex items-center gap-2 text-xs text-[#748078]">
                    <FiMapPin className="shrink-0 text-[#176b45]" />
                    {event.location}
                  </p>

                  <p className="flex items-center gap-2 text-xs text-[#748078]">
                    <FiCalendar className="shrink-0 text-[#176b45]" />
                    {event.time}
                  </p>

                  {event.attendees && (
                    <p className="flex items-center gap-2 text-xs text-[#748078]">
                      <FiUsers className="shrink-0 text-[#176b45]" />
                      {event.attendees} participants
                    </p>
                  )}
                </div>

                <div className="mt-auto space-y-3 border-t border-[#edf0ec] pt-4">
                  <Link
                    href="/events/id"
                    className="flex items-center justify-between rounded-xl bg-[#176b45] px-4 py-3 text-xs font-extrabold !text-white transition hover:bg-[#125638] hover:!text-white"
                  >
                    <span className="!text-white">View Details</span>
                    <FiArrowUpRight className="!text-white" size={16} />
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleInterest(event.id)}
                    aria-pressed={isInterested}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-extrabold transition ${
                      isInterested
                        ? "border-[#176b45] bg-[#edf4ed] !text-[#176b45]"
                        : "border-[#dce7dd] bg-white !text-[#176b45] hover:border-[#176b45] hover:bg-[#f3f8f3]"
                    }`}
                  >
                    {isInterested ? (
                      <>
                        <FiCheck size={15} />
                        Interested
                      </>
                    ) : (
                      <>
                        <FiHeart size={15} />
                        I'm Interested
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {events.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#d8e2d8] bg-white py-16 text-center">
          <p className="font-extrabold text-[#153b29]">
            No events available
          </p>
          <p className="mt-2 text-sm text-[#748078]">
            Check back later for upcoming community events.
          </p>
        </div>
      )}
    </div>
  );
}
