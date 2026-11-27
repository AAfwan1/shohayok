
"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  FiArrowUpRight,
  FiHeart,
  FiUsers,
  FiPlus,
  FiPlay,
  FiX,
  FiMail,
  FiPhone,
  FiMapPin,
  FiFacebook,
  FiInstagram,
  FiYoutube,
  FiSend,
} from "react-icons/fi";

const workItems = [
  {
    title: "Community Support",
    category: "Community",
    image:
      "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1000&q=85",
    video: "/videos/community-support.mp4",
  },
  {
    title: "Food Distribution",
    category: "Food Support",
    image:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=85",
    video: "/videos/food-distribution.mp4",
  },
  {
    title: "Helping Together",
    category: "Volunteering",
    image:
      "https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?auto=format&fit=crop&w=1000&q=85",
    video: "/videos/volunteering.mp4",
  },
];

const CONTACT_EMAIL = "your-email@example.com";

export default function HomePage() {
  const [activeVideo, setActiveVideo] = useState(null);

  function handleContactSubmit(e) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);
    const name = form.get("name");
    const email = form.get("email");
    const subject = form.get("subject");
    const message = form.get("message");

    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;

    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
  }

  return (
    <>
      {/* HERO */}
      <section className="bg-[#f0f5ef]">
        <div className="container-shell grid min-h-[540px] items-center gap-10 py-16 lg:grid-cols-2">
          <div className="max-w-xl">
            <span className="eyebrow">Together we can help</span>

            <h1 className="mt-5 text-[clamp(44px,6vw,70px)] font-black leading-[.99] tracking-[-.065em] text-[#173c29]">
              Small acts.{" "}
              <span className="text-[#c9434b]">Big impact.</span>
            </h1>

            <p className="mt-5 text-sm leading-7 text-[#66766b]">
              Discover donation requests and community events.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/explore" className="btn-primary">
                Explore <FiArrowUpRight />
              </Link>

              <Link href="/create-post" className="btn-outline">
                Create a post <FiPlus />
              </Link>
            </div>
          </div>

          <div className="relative mx-auto h-[400px] w-full max-w-[530px] overflow-hidden rounded-[30px] rounded-bl-[100px]">
            <Image
              src="https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1400&q=90"
              alt="Community volunteers"
              fill
              priority
              unoptimized
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* OUR WORK */}
      <section id="our-work" className="section-space">
        <div className="container-shell">
          <div className="mb-8">
            <span className="eyebrow">Our work</span>

            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#153b29]">
              Making a difference.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {workItems.map((work) => (
              <button
                key={work.title}
                type="button"
                onClick={() => setActiveVideo(work)}
                className="group text-left"
              >
                <div className="relative h-[240px] overflow-hidden rounded-2xl bg-[#e8eee8]">
                  <Image
                    src={work.image}
                    alt={work.title}
                    fill
                    unoptimized
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />

                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/35">
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-white text-[#176b45] shadow-lg transition group-hover:scale-110">
                      <FiPlay size={22} fill="currentColor" />
                    </span>
                  </div>
                </div>

                <p className="mt-4 text-xs font-bold text-[#c9434b]">
                  {work.category}
                </p>

                <h3 className="mt-2 text-lg font-extrabold text-[#153b29]">
                  {work.title}
                </h3>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* EXPLORE */}
      <section className="section-space bg-[#edf4ed]">
        <div className="container-shell">
          <div className="mb-8">
            <span className="eyebrow">Explore</span>

            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#153b29]">
              Find your way to help.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Link href="/events" className="card group p-6">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff0e8] text-[#c66a3c]">
                <FiUsers size={22} />
              </span>

              <h3 className="mt-5 text-xl font-extrabold">Events</h3>

              <p className="mt-2 text-sm text-[#758178]">
                Join community activities.
              </p>

              <span className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold text-[#176b45]">
                Explore events <FiArrowUpRight />
              </span>
            </Link>

            <Link href="/explore" className="card group p-6">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e8f2e9] text-[#176b45]">
                <FiHeart size={22} />
              </span>

              <h3 className="mt-5 text-xl font-extrabold">
                Donation Requests
              </h3>

              <p className="mt-2 text-sm text-[#758178]">
                Support people in need.
              </p>

              <span className="mt-5 inline-flex items-center gap-2 text-xs font-extrabold text-[#176b45]">
                Explore requests <FiArrowUpRight />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="section-space">
        <div className="container-shell">
          <div className="mb-8">
            <span className="eyebrow">Contact</span>

            <h2 className="mt-3 text-3xl font-black tracking-tight text-[#153b29]">
              Get in touch.
            </h2>
          </div>

          <div className="grid overflow-hidden rounded-[28px] border border-[#e5ece4] bg-white shadow-sm md:grid-cols-[0.8fr_1.2fr]">
            {/* CONTACT INFORMATION */}
            <div className="bg-[#153b29] p-8 text-white md:p-10">
              <h3 className="text-2xl font-black">
                Let&apos;s talk.
              </h3>

              <p className="mt-3 text-sm leading-7 text-white/65">
                Have a question or an idea? We would love to hear from you.
              </p>

              <div className="mt-10 space-y-6">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex items-center gap-4 text-sm text-white transition hover:text-[#b8d8bf]"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10">
                    <FiMail size={19} />
                  </span>
                  {CONTACT_EMAIL}
                </a>

                <a
                  href="tel:+8801000000000"
                  className="flex items-center gap-4 text-sm text-white transition hover:text-[#b8d8bf]"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10">
                    <FiPhone size={19} />
                  </span>
                  +880 1000-000000
                </a>

                <div className="flex items-center gap-4 text-sm text-white">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/10">
                    <FiMapPin size={19} />
                  </span>
                  Bangladesh
                </div>
              </div>

              <div className="mt-12 border-t border-white/15 pt-7">
                <p className="text-xs font-bold text-white/65">
                  Follow Shohayok
                </p>

                <div className="mt-4 flex gap-3">
                  {[
                    {
                      href: "https://facebook.com/",
                      label: "Facebook",
                      Icon: FiFacebook,
                    },
                    {
                      href: "https://instagram.com/",
                      label: "Instagram",
                      Icon: FiInstagram,
                    },
                    {
                      href: "https://youtube.com/",
                      label: "YouTube",
                      Icon: FiYoutube,
                    },
                  ].map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid h-11 w-11 place-items-center rounded-full bg-white/10 !text-white transition hover:bg-white hover:!text-[#176b45]"
                    >
                      <Icon size={19} />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* CONTACT FORM */}
            <div className="p-8 md:p-10" id="contact">
              <h3 className="text-xl font-extrabold text-[#153b29]">
                Send us a message
              </h3>

              <form onSubmit={handleContactSubmit} className="mt-7 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block text-xs font-bold text-[#425348]"
                    >
                      Your name
                    </label>

                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      maxLength={100}
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-[#e1e9e0] bg-[#f8faf7] px-4 py-3 text-sm text-[#153b29] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block text-xs font-bold text-[#425348]"
                    >
                      Email address
                    </label>

                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#e1e9e0] bg-[#f8faf7] px-4 py-3 text-sm text-[#153b29] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="mb-2 block text-xs font-bold text-[#425348]"
                  >
                    Subject
                  </label>

                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    maxLength={150}
                    placeholder="What is this about?"
                    className="w-full rounded-xl border border-[#e1e9e0] bg-[#f8faf7] px-4 py-3 text-sm text-[#153b29] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block text-xs font-bold text-[#425348]"
                  >
                    Message
                  </label>

                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    maxLength={3000}
                    placeholder="Write your message..."
                    className="w-full resize-none rounded-xl border border-[#e1e9e0] bg-[#f8faf7] px-4 py-3 text-sm text-[#153b29] outline-none transition placeholder:text-[#a0aaa2] focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176b45] px-6 py-3.5 text-sm font-bold !text-white transition hover:bg-[#153b29]"
                >
                  Send message
                  <FiSend size={16} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO POPUP */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-black"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveVideo(null)}
              aria-label="Close video"
              className="absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/60 !text-white hover:bg-black"
            >
              <FiX size={22} />
            </button>

            <video
              key={activeVideo.video}
              src={activeVideo.video}
              controls
              autoPlay
              playsInline
              className="aspect-video w-full"
            />

            <div className="p-4 text-white">
              <h3 className="font-bold">{activeVideo.title}</h3>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
