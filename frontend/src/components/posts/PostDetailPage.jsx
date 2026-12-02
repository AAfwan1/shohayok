
"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCalendar,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiHeart,
  FiImage,
  FiMapPin,
  FiShare2,
  FiTarget,
  FiUsers,
  FiX,
} from "react-icons/fi";

import {
  getPostForView,
  getMyInterest,
  addInterest,
  removeInterest,
  sharePost,
} from "@/lib/postApi";

import { initiateDonation } from "@/lib/donationApi";
import { useSelector } from "react-redux";

const formatDate = (date) => {
  if (!date) return "Date not specified";

  return new Date(date).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatAmount = (amount, currency = "BDT") => {
  return (
    new Intl.NumberFormat("en-BD", {
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0) +
    ` ${currency === "BDT" ? "৳" : currency}`
  );
};

function DetailItem({ icon: Icon, label, value }) {
  if (!value) return null;

  return (
    <div className="flex items-start gap-3">
      <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf2eb] text-[#176b45]">
        <Icon size={17} />
      </span>

      <div className="min-w-0">
        <p className="text-xs font-medium text-[#718078]">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-[#153b29]">
          {value}
        </p>
      </div>
    </div>
  );
}

function DonationForm({ postId, disabled }) {
  const [form, setForm] = useState({
    amount: "",
    name: "",
    email: "",
    phone: "",
    note: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));

    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (loading || disabled) return;

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount < 10) {
      setError("Minimum donation amount is ৳10.");
      return;
    }

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await initiateDonation({
        postId,
        amount,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        note: form.note.trim(),
      });

      if (!result?.checkoutUrl) {
        throw new Error(
          "Payment checkout URL was not received."
        );
      }

      window.location.assign(result.checkoutUrl);
    } catch (err) {
      setError(
        err.message || "Unable to start your donation payment."
      );

      setLoading(false);
    }
  };

  return (
    <div className="mt-7 border-t border-[#e5ece5] pt-6">
      <h3 className="text-lg font-bold text-[#153b29]">
        Make a donation
      </h3>

      <p className="mt-1 text-sm text-[#718078]">
        Your support can make a real difference.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#153b29]">
            Donation amount (৳)
          </label>

          <input
            type="number"
            name="amount"
            min="10"
            step="1"
            required
            value={form.amount}
            onChange={updateField}
            placeholder="Enter amount"
            disabled={loading || disabled}
            className="w-full rounded-xl border border-[#dce7dd] bg-[#f7faf7] px-4 py-3 text-sm outline-none transition focus:border-[#176b45] disabled:opacity-60"
          />

          <div className="mt-2 flex flex-wrap gap-2">
            {[100, 500, 1000, 2000].map((amount) => (
              <button
                key={amount}
                type="button"
                disabled={loading || disabled}
                onClick={() =>
                  setForm((current) => ({
                    ...current,
                    amount: String(amount),
                  }))
                }
                className="rounded-lg border border-[#dce7dd] px-3 py-1.5 text-xs font-semibold text-[#176b45] transition hover:bg-[#eaf2eb] disabled:opacity-50"
              >
                ৳{amount}
              </button>
            ))}
          </div>
        </div>

        {[
          {
            name: "name",
            label: "Full name",
            placeholder: "Your name",
            type: "text",
          },
          {
            name: "email",
            label: "Email address",
            placeholder: "you@example.com",
            type: "email",
          },
          {
            name: "phone",
            label: "Phone number",
            placeholder: "01XXXXXXXXX",
            type: "tel",
          },
        ].map((field) => (
          <div key={field.name}>
            <label className="mb-2 block text-sm font-semibold text-[#153b29]">
              {field.label}
            </label>

            <input
              type={field.type}
              name={field.name}
              required
              value={form[field.name]}
              onChange={updateField}
              placeholder={field.placeholder}
              disabled={loading || disabled}
              className="w-full rounded-xl border border-[#dce7dd] bg-[#f7faf7] px-4 py-3 text-sm outline-none transition focus:border-[#176b45] disabled:opacity-60"
            />
          </div>
        ))}

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#153b29]">
            Note (optional)
          </label>

          <textarea
            name="note"
            rows={3}
            maxLength={500}
            value={form.note}
            onChange={updateField}
            placeholder="Write a message..."
            disabled={loading || disabled}
            className="w-full resize-none rounded-xl border border-[#dce7dd] bg-[#f7faf7] px-4 py-3 text-sm outline-none transition focus:border-[#176b45] disabled:opacity-60"
          />
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || disabled}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b45] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#125638] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiHeart size={17} />

          {loading
            ? "Connecting to payment..."
            : "Continue to payment"}
        </button>

        <p className="text-center text-xs text-[#8a9890]">
          You will be redirected to SSLCommerz secure checkout.
        </p>
      </form>
    </div>
  );
}

export default function PostDetailPage({
  postId,
  expectedType,
}) {
  const params = useParams();
  const id = postId || params?.id;

  const isAuthenticated = useSelector(
    (state) => state.user.isAuthenticated
  );

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [interested, setInterested] = useState(false);
  const [interestLoading, setInterestLoading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const images = useMemo(() => {
    if (!post) return [];

    const allImages = [
      post.coverImage,
      ...(Array.isArray(post.images) ? post.images : []),
    ].filter(Boolean);

    return [...new Set(allImages)];
  }, [post]);

  const isLightboxOpen = lightboxIndex !== null;
  const isDonation = post?.type === "donation_request";

  const loadPost = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError("");

    try {
      const data = await getPostForView(id);
      const currentPost = data?.post || data;

      if (!currentPost) {
        throw new Error("Post not found.");
      }

      if (
        expectedType &&
        currentPost.type !== expectedType
      ) {
        throw new Error("This post is not available here.");
      }

      setPost(currentPost);
    } catch (err) {
      setError(err.message || "Unable to load this post.");
    } finally {
      setLoading(false);
    }
  }, [id, expectedType]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  useEffect(() => {
    if (
      !isAuthenticated ||
      !id ||
      post?.type !== "event"
    ) {
      return;
    }

    let active = true;

    getMyInterest(id)
      .then((data) => {
        if (active) {
          setInterested(Boolean(data?.interested));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [id, isAuthenticated, post?.type]);

  const closeLightbox = useCallback(() => {
    setLightboxIndex(null);
  }, []);

  const showPreviousImage = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null || images.length === 0) {
        return current;
      }

      return (current - 1 + images.length) % images.length;
    });
  }, [images.length]);

  const showNextImage = useCallback(() => {
    setLightboxIndex((current) => {
      if (current === null || images.length === 0) {
        return current;
      }

      return (current + 1) % images.length;
    });
  }, [images.length]);

  useEffect(() => {
    if (!isLightboxOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPreviousImage();
      if (event.key === "ArrowRight") showNextImage();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    isLightboxOpen,
    closeLightbox,
    showPreviousImage,
    showNextImage,
  ]);

  const handleInterest = async () => {
    if (!isAuthenticated || interestLoading) return;

    setInterestLoading(true);

    try {
      if (interested) {
        await removeInterest(id);
        setInterested(false);
      } else {
        await addInterest(id);
        setInterested(true);
      }
    } catch (err) {
      setError(err.message || "Unable to update interest.");
    } finally {
      setInterestLoading(false);
    }
  };

  const handleShare = async () => {
    try {
      await sharePost(id);
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Sharing or clipboard access may be unavailable.
    }
  };

  if (loading) {
    return (
      <main className="container-shell py-16">
        <div className="mx-auto max-w-4xl animate-pulse space-y-5">
          <div className="h-8 w-1/3 rounded-lg bg-[#e5ece5]" />
          <div className="h-80 rounded-3xl bg-[#e5ece5]" />
          <div className="h-5 w-2/3 rounded bg-[#e5ece5]" />
          <div className="h-5 w-1/2 rounded bg-[#e5ece5]" />
        </div>
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="container-shell py-20 text-center">
        <h2 className="text-2xl font-bold text-[#153b29]">
          Post unavailable
        </h2>

        <p className="mt-2 text-sm text-[#718078]">
          {error || "We couldn't find this post."}
        </p>

        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#176b45] px-5 py-3 text-sm font-semibold text-white"
        >
          <FiArrowLeft />
          Back to home
        </Link>
      </main>
    );
  }

  const details = isDonation
    ? post.donationDetails || {}
    : post.eventDetails || {};

  const author = post.author || {};

  const goal = Number(details.goalAmount) || 0;
  const raised = Number(post.raisedAmount) || 0;
  const donorCount = Number(post.donorCount) || 0;

  const remaining = Math.max(0, goal - raised);

  const progress =
    goal > 0
      ? Math.min(
          100,
          Math.round((raised / goal) * 100)
        )
      : 0;

  const approved =
    String(post.status).toLowerCase() === "approved";

  return (
    <main className="min-h-screen bg-[#f7faf7] pb-16">
      <div className="container-shell pt-8">
        <Link
          href={isDonation ? "/explore" : "/events"}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b45] transition hover:gap-3"
        >
          <FiArrowLeft />
          Back to {isDonation ? "explore" : "events"}
        </Link>

        <div className="mt-6 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_370px]">
          <div className="min-w-0">
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-[#e5ece5] shadow-sm">
              {images[0] ? (
                <>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(0)}
                    aria-label="View image"
                    className="absolute inset-0 z-10 h-full w-full cursor-zoom-in"
                  >
                    <Image
                      src={images[0]}
                      alt={post.title || "Post image"}
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 70vw"
                      className="object-cover transition duration-500 hover:scale-[1.02]"
                    />
                  </button>

                  <span className="pointer-events-none absolute left-5 top-5 z-20 rounded-full bg-white/95 px-4 py-2 text-xs font-bold capitalize text-[#176b45] shadow-sm">
                    {isDonation
                      ? "Donation request"
                      : "Event"}
                  </span>

                  <button
                    type="button"
                    onClick={() => setLightboxIndex(0)}
                    className="absolute bottom-4 right-4 z-20 flex items-center gap-2 rounded-xl bg-black/55 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/70"
                  >
                    <FiImage size={15} />
                    View image
                  </button>
                </>
              ) : (
                <div className="flex h-full items-center justify-center text-[#91a398]">
                  <FiImage size={48} />
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`View image ${index + 1}`}
                    className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 border-transparent transition hover:border-[#176b45] focus:border-[#176b45]"
                  >
                    <Image
                      src={image}
                      alt={`${post.title || "Post"} image ${index + 1}`}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="mt-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#e5f1e8] px-3 py-1.5 text-xs font-bold capitalize text-[#176b45]">
                  {details.category ||
                    (isDonation
                      ? "Community support"
                      : "Community event")}
                </span>

                {approved && (
                  <span className="flex items-center gap-1 rounded-full bg-[#e5f1e8] px-3 py-1.5 text-xs font-semibold text-[#176b45]">
                    <FiCheck size={13} />
                    Verified
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[#153b29] sm:text-4xl">
                {post.title}
              </h1>

              <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#718078]">
                {isDonation ? (
                  <>
                    {details.location && (
                      <span className="flex items-center gap-2">
                        <FiMapPin className="text-[#176b45]" />
                        {details.location}
                      </span>
                    )}

                    {details.neededBy && (
                      <span className="flex items-center gap-2">
                        <FiCalendar className="text-[#176b45]" />
                        Needed by {formatDate(details.neededBy)}
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    {details.location && (
                      <span className="flex items-center gap-2">
                        <FiMapPin className="text-[#176b45]" />
                        {details.location}
                      </span>
                    )}

                    {details.startAt && (
                      <span className="flex items-center gap-2">
                        <FiCalendar className="text-[#176b45]" />
                        {formatDate(details.startAt)}
                      </span>
                    )}

                    {details.startAt && (
                      <span className="flex items-center gap-2">
                        <FiClock className="text-[#176b45]" />
                        {new Date(details.startAt).toLocaleTimeString(
                          [],
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>

            <section className="mt-8 rounded-3xl border border-[#e5ece5] bg-white p-6 sm:p-8">
              <h2 className="text-xl font-bold text-[#153b29]">
                About this {isDonation ? "request" : "event"}
              </h2>

              <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#617168]">
                {post.description || "No description provided."}
              </div>

              {details.address && (
                <div className="mt-6 border-t border-[#e5ece5] pt-5">
                  <DetailItem
                    icon={FiMapPin}
                    label="Address"
                    value={details.address}
                  />
                </div>
              )}
            </section>

            <section className="mt-6 rounded-3xl border border-[#e5ece5] bg-white p-6">
              <h2 className="text-lg font-bold text-[#153b29]">
                Posted by
              </h2>

              <Link
                href={author._id ? `/user/${author._id}` : "#"}
                className="mt-5 flex items-center gap-4"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#e5ece5]">
                  {author.profileImage ? (
                    <Image
                      src={author.profileImage}
                      alt={author.fullName || "Author"}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-lg font-bold text-[#176b45]">
                      {(author.fullName || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="font-bold text-[#153b29]">
                    {author.fullName || "Community member"}
                  </p>

                  {author.username && (
                    <p className="mt-1 text-sm text-[#718078]">
                      @{author.username}
                    </p>
                  )}
                </div>

                <FiArrowRight className="ml-auto shrink-0 text-[#176b45]" />
              </Link>
            </section>

            <button
              type="button"
              onClick={handleShare}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-[#dce7dd] bg-white px-5 py-3 text-sm font-semibold text-[#176b45] transition hover:bg-[#eaf2eb]"
            >
              <FiShare2 size={16} />
              Share this post
            </button>
          </div>

          <aside className="min-w-0 lg:sticky lg:top-6">
            <div className="rounded-3xl border border-[#e5ece5] bg-white p-6 shadow-sm">
              {isDonation ? (
                <>
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#176b45]">
                    <FiHeart />
                    Fundraising progress
                  </div>

                  <div className="mt-5">
                    <p className="text-3xl font-extrabold text-[#153b29]">
                      {formatAmount(raised)}
                    </p>

                    <p className="mt-1 text-sm text-[#718078]">
                      raised of{" "}
                      {goal > 0
                        ? formatAmount(goal)
                        : "No target specified"}
                    </p>
                  </div>

                  {goal > 0 && (
                    <div className="mt-5">
                      <div className="h-3 overflow-hidden rounded-full bg-[#eaf2eb]">
                        <div
                          className="h-full rounded-full bg-[#238653] transition-all duration-500"
                          style={{
                            width: `${progress}%`,
                          }}
                        />
                      </div>

                      <div className="mt-2 flex justify-between gap-2 text-xs font-semibold">
                        <span className="text-[#176b45]">
                          {progress}% funded
                        </span>

                        <span className="text-right text-[#718078]">
                          {formatAmount(remaining)} remaining
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-[#f2f7f2] p-4">
                      <FiTarget
                        className="text-[#176b45]"
                        size={19}
                      />

                      <p className="mt-3 text-lg font-bold text-[#153b29]">
                        {goal > 0
                          ? formatAmount(goal)
                          : "—"}
                      </p>

                      <p className="mt-1 text-xs text-[#718078]">
                        Goal
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#f2f7f2] p-4">
                      <FiUsers
                        className="text-[#176b45]"
                        size={19}
                      />

                      <p className="mt-3 text-lg font-bold text-[#153b29]">
                        {donorCount.toLocaleString("en-BD")}
                      </p>

                      <p className="mt-1 text-xs text-[#718078]">
                        Supporters
                      </p>
                    </div>
                  </div>

                  {approved ? (
                    <DonationForm
                      postId={post._id || id}
                    />
                  ) : (
                    <div className="mt-7 rounded-2xl bg-[#f2f7f2] p-4 text-center text-sm text-[#718078]">
                      Donations are available after this request is approved.
                    </div>
                  )}
                </>
              ) : (
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf2eb] text-[#176b45]">
                    <FiCalendar size={21} />
                  </span>

                  <h2 className="mt-4 text-xl font-bold text-[#153b29]">
                    Event information
                  </h2>

                  <div className="mt-6 space-y-5">
                    <DetailItem
                      icon={FiCalendar}
                      label="Start date"
                      value={formatDate(details.startAt)}
                    />

                    {details.endAt && (
                      <DetailItem
                        icon={FiCalendar}
                        label="End date"
                        value={formatDate(details.endAt)}
                      />
                    )}

                    <DetailItem
                      icon={FiMapPin}
                      label="Location"
                      value={
                        details.location || details.address
                      }
                    />

                    {details.category && (
                      <DetailItem
                        icon={FiTarget}
                        label="Category"
                        value={details.category}
                      />
                    )}
                  </div>

                  <div className="mt-7 border-t border-[#e5ece5] pt-6">
                    <button
                      type="button"
                      onClick={handleInterest}
                      disabled={
                        !isAuthenticated || interestLoading
                      }
                      className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                        interested
                          ? "border border-[#176b45] bg-[#eaf2eb] text-[#176b45]"
                          : "bg-[#176b45] text-white hover:bg-[#125638]"
                      }`}
                    >
                      {interested ? <FiCheck /> : <FiHeart />}

                      {interestLoading
                        ? "Please wait..."
                        : interested
                          ? "Interested"
                          : "I'm interested"}
                    </button>

                    {!isAuthenticated && (
                      <p className="mt-3 text-center text-xs text-[#718078]">
                        Log in to show your interest in this event.
                      </p>
                    )}

                    <p className="mt-4 text-center text-xs text-[#8a9890]">
                      {post.interestCount || 0} people interested
                    </p>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>

      {isLightboxOpen && images[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image gallery"
          onClick={closeLightbox}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close image gallery"
            className="absolute right-5 top-5 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <FiX size={24} />
          </button>

          <div className="absolute left-5 top-7 z-30 text-sm font-medium text-white/80">
            {lightboxIndex + 1} / {images.length}
          </div>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showPreviousImage();
                }}
                aria-label="Previous image"
                className="absolute left-3 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:left-6 sm:h-14 sm:w-14"
              >
                <FiChevronLeft size={30} />
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  showNextImage();
                }}
                aria-label="Next image"
                className="absolute right-3 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 sm:right-6 sm:h-14 sm:w-14"
              >
                <FiChevronRight size={30} />
              </button>
            </>
          )}

          <div
            onClick={(event) => event.stopPropagation()}
            className="relative h-[80vh] w-full max-w-6xl"
          >
            <Image
              key={images[lightboxIndex]}
              src={images[lightboxIndex]}
              alt={`${post.title || "Post"} image ${lightboxIndex + 1}`}
              fill
              priority
              sizes="100vw"
              className="object-contain"
            />
          </div>

          {images.length > 1 && (
            <div className="absolute bottom-5 left-1/2 flex max-w-[90vw] -translate-x-1/2 gap-2 overflow-x-auto rounded-xl bg-black/40 p-2">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLightboxIndex(index);
                  }}
                  aria-label={`Open image ${index + 1}`}
                  className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    index === lightboxIndex
                      ? "border-white"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
