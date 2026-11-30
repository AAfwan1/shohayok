
"use client";

import Image from "next/image";
import Link from "next/link";
import {
  FiCalendar,
  FiMapPin,
  FiArrowUpRight,
  FiUsers,
  FiCheck,
  FiHeart,
  FiRefreshCw,
} from "react-icons/fi";
import useEvents from "@/hook/useEvents";

function getEventDate(date) {
  if (!date) return { day: "--", month: "---" };

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) {
    return { day: "--", month: "---" };
  }

  return {
    day: value.toLocaleDateString("en-US", { day: "2-digit" }),
    month: value.toLocaleDateString("en-US", { month: "short" }),
  };
}

function getEventTime(startAt, endAt) {
  if (!startAt) return "Time not specified";

  const start = new Date(startAt);

  if (Number.isNaN(start.getTime())) return "Time not specified";

  const format = (date) =>
    date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });

  const startTime = format(start);

  if (!endAt) return startTime;

  const end = new Date(endAt);

  if (Number.isNaN(end.getTime())) return startTime;

  return `${startTime} - ${format(end)}`;
}

export default function EventsPage() {
  const {
    events,
    loading,
    error,
    pendingIds,
    toggleInterest,
    refreshEvents,
  } = useEvents();

  return (
    <div className="container-shell py-10">
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="card h-[480px] animate-pulse overflow-hidden"
            >
              <div className="h-[210px] bg-[#edf0ec]" />
              <div className="space-y-4 p-5">
                <div className="h-3 w-1/3 rounded bg-[#edf0ec]" />
                <div className="h-5 w-3/4 rounded bg-[#edf0ec]" />
                <div className="h-3 w-full rounded bg-[#edf0ec]" />
                <div className="h-3 w-2/3 rounded bg-[#edf0ec]" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-dashed border-[#d8e2d8] bg-white py-16 text-center">
          <p className="font-extrabold text-[#153b29]">
            Unable to load events
          </p>

          <p className="mt-2 text-sm text-[#748078]">
            {error}
          </p>

          <button
            type="button"
            onClick={refreshEvents}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#176b45] px-5 py-3 text-xs font-extrabold text-white transition hover:bg-[#125638]"
          >
            <FiRefreshCw size={14} />
            Try Again
          </button>
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8e2d8] bg-white py-16 text-center">
          <p className="font-extrabold text-[#153b29]">
            No events available
          </p>

          <p className="mt-2 text-sm text-[#748078]">
            Check back later for upcoming community events.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const { day, month } = getEventDate(
              event.eventDetails?.startAt
            );

            const isInterested = Boolean(event.isInterested);
            const isPending = pendingIds.includes(event._id);

            return (
              <article
                key={event._id}
                className="card flex h-full flex-col overflow-hidden"
              >
                <div className="group relative h-[210px] overflow-hidden">
                  {event.coverImage ? (
                    <Image
                      src={event.coverImage}
                      alt={event.title}
                      fill
                      unoptimized
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="h-full w-full bg-[#edf4ed]" />
                  )}

                  <div className="absolute left-4 top-4 min-w-[58px] rounded-xl bg-white p-3 text-center shadow-sm">
                    <p className="text-xl font-black leading-none text-[#176b45]">
                      {day}
                    </p>

                    <p className="mt-1 text-[9px] font-black uppercase tracking-widest text-[#c9434b]">
                      {month}
                    </p>
                  </div>

                  <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1.5 text-[10px] font-black text-[#176b45]">
                    Event
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#c9434b]">
                    {event.eventDetails?.category || "Community"}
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
                      {event.eventDetails?.location || "Location not specified"}
                    </p>

                    <p className="flex items-center gap-2 text-xs text-[#748078]">
                      <FiCalendar className="shrink-0 text-[#176b45]" />
                      {getEventTime(
                        event.eventDetails?.startAt,
                        event.eventDetails?.endAt
                      )}
                    </p>

                    <p className="flex items-center gap-2 text-xs text-[#748078]">
                      <FiUsers className="shrink-0 text-[#176b45]" />
                      {event.interestCount || 0} participants
                    </p>
                  </div>

                  <div className="mt-auto space-y-3 border-t border-[#edf0ec] pt-4">
                    <Link
                      href={`/events/${event._id}`}
                      className="flex items-center justify-between rounded-xl bg-[#176b45] px-4 py-3 text-xs font-extrabold !text-white transition hover:bg-[#125638] hover:!text-white"
                    >
                      <span className="!text-white">View Details</span>
                      <FiArrowUpRight className="!text-white" size={16} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleInterest(event._id)}
                      disabled={isPending}
                      aria-pressed={isInterested}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-extrabold transition disabled:cursor-not-allowed disabled:opacity-60 ${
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
      )}
    </div>
  );
}
 