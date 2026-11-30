
"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import {
  getPosts,
  getMyInterest,
  addInterest,
  removeInterest,
} from "@/lib/postApi";

export default function useEvents() {
  const router = useRouter();
  const pathname = usePathname();
  const isAuthenticated = useSelector(
    (state) => state.user.isAuthenticated
  );

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pendingIds, setPendingIds] = useState([]);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getPosts({
        type: "event",
        page: 1,
        limit: 12,
      });

      const posts = result.posts;
      setEvents(posts);

      if (isAuthenticated && posts.length) {
        const interests = await Promise.allSettled(
          posts.map((post) => getMyInterest(post._id))
        );

        setEvents((current) =>
          current.map((post, index) => ({
            ...post,
            isInterested:
              interests[index].status === "fulfilled"
                ? interests[index].value
                : false,
          }))
        );
      }
    } catch (err) {
      setError(err.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const toggleInterest = useCallback(
    async (eventId) => {
      if (!isAuthenticated) {
        const returnTo = `${pathname}?event=${encodeURIComponent(eventId)}`;

        router.push(`/login?next=${encodeURIComponent(returnTo)}`);
        return;
      }

      const event = events.find((item) => item._id === eventId);

      if (!event || pendingIds.includes(eventId)) return;

      setPendingIds((current) => [...current, eventId]);
      setError("");

      try {
        if (event.isInterested) {
          await removeInterest(eventId);
        } else {
          await addInterest(eventId);
        }

        setEvents((current) =>
          current.map((item) =>
            item._id === eventId
              ? {
                  ...item,
                  isInterested: !event.isInterested,
                  interestCount: Math.max(
                    0,
                    (item.interestCount || 0) +
                      (event.isInterested ? -1 : 1)
                  ),
                }
              : item
          )
        );
      } catch (err) {
        setError(err.message || "Unable to update your interest.");
      } finally {
        setPendingIds((current) =>
          current.filter((id) => id !== eventId)
        );
      }
    },
    [events, isAuthenticated, pathname, pendingIds, router]
  );

  return {
    events,
    loading,
    error,
    pendingIds,
    toggleInterest,
    refreshEvents: loadEvents,
  };
}
