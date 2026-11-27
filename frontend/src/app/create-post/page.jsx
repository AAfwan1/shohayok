
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FiArrowLeft,
  FiInfo,
  FiUploadCloud,
  FiX,
  FiImage,
  FiCalendar,
} from "react-icons/fi";

const types = [
  {
    value: "event",
    label: "Event",
    detail: "Create a community activity people can attend or volunteer for.",
  },
  {
    value: "donation",
    label: "Donation Request",
    detail: "Request financial support for a person, family, or cause.",
  },
];

const categories = [
  "Community Support",
  "Medical",
  "Education",
  "Food and Essentials",
  "Environment",
  "Blood Donation",
  "Animal Welfare",
  "Other",
];

export default function CreatePostPage() {
  const [type, setType] = useState("event");
  const [category, setCategory] = useState("");
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const urls = images.map((file) => URL.createObjectURL(file));
    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images]);

  const handleImageUpload = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    const imageFiles = selectedFiles.filter((file) =>
      file.type.startsWith("image/")
    );

    setImages((current) => [...current, ...imageFiles]);
    setSubmitted(false);
    e.target.value = "";
  };

  const removeImage = (index) => {
    setImages((current) => current.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="container-shell max-w-3xl py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-xs font-bold text-[#748078] transition hover:text-[#176b45]"
      >
        <FiArrowLeft />
        Back home
      </Link>

      <div className="mt-8">
        <span className="eyebrow">Share something meaningful</span>

        <h1 className="mt-3 text-4xl font-black tracking-[-.05em] text-[#153b29]">
          Create a new post.
        </h1>

        <p className="mt-3 text-sm leading-7 text-[#748078]">
          Share an event or donation request with your community. Every
          submission is reviewed by the Shohayok team before becoming public.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 space-y-6 rounded-2xl border border-[#e6ebe5] bg-white p-6 md:p-8"
      >
        {/* POST TYPE */}
        <div>
          <label className="form-label">What would you like to create?</label>

          <div className="grid gap-3 sm:grid-cols-2">
            {types.map((item) => (
              <button
                type="button"
                key={item.value}
                onClick={() => {
                  setType(item.value);
                  setSubmitted(false);
                }}
                className={`rounded-xl border p-4 text-left transition ${
                  type === item.value
                    ? "border-[#176b45] bg-[#f0f6f0] ring-1 ring-[#176b45]"
                    : "border-[#e6ebe5] hover:border-[#b8cbb9]"
                }`}
              >
                <span className="block text-sm font-extrabold text-[#153b29]">
                  {item.label}
                </span>

                <span className="mt-2 block text-[11px] leading-5 text-[#748078]">
                  {item.detail}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* TITLE */}
        <div>
          <label htmlFor="title" className="form-label">
            {type === "event" ? "Event title" : "Request title"}
          </label>

          <input
            id="title"
            name="title"
            required
            maxLength={120}
            className="form-field"
            placeholder={
              type === "event"
                ? "e.g. Community Food Distribution"
                : "e.g. Help a family with medical expenses"
            }
          />
        </div>

        {/* DESCRIPTION */}
        <div>
          <label htmlFor="description" className="form-label">
            Description
          </label>

          <textarea
            id="description"
            name="description"
            required
            minLength={20}
            rows={6}
            maxLength={5000}
            className="form-field resize-y"
            placeholder={
              type === "event"
                ? "Explain what the event is about, what participants will do and how people can join..."
                : "Explain who needs support, why it is needed and how the donation will help..."
            }
          />

          <p className="mt-1 text-right text-[10px] text-[#89938c]">
            Provide enough details for people to understand your post.
          </p>
        </div>

        {/* CATEGORY AND LOCATION */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="category" className="form-label">
              Category
            </label>

            <select
              id="category"
              name="category"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="form-field"
            >
              <option value="" disabled>
                Select a category
              </option>

              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {category === "Other" && (
              <div className="mt-3">
                <label htmlFor="customCategory" className="form-label">
                  Write your category
                </label>

                <input
                  id="customCategory"
                  name="customCategory"
                  required
                  maxLength={60}
                  className="form-field"
                  placeholder="Enter your category"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="location" className="form-label">
              Location
            </label>

            <input
              id="location"
              name="location"
              required
              maxLength={150}
              className="form-field"
              placeholder="Area, city"
            />
          </div>
        </div>

        {/* EVENT SCHEDULE */}
        {type === "event" && (
          <div className="rounded-xl border border-[#e6ebe5] p-4">
            <h3 className="mb-4 flex items-center gap-2 text-sm font-extrabold text-[#153b29]">
              <FiCalendar className="text-[#176b45]" />
              Event Schedule
            </h3>

            <div className="space-y-4">
              <div>
                <label htmlFor="eventDate" className="form-label">
                  Event date
                </label>

                <input
                  id="eventDate"
                  name="eventDate"
                  required
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  className="form-field"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="startTime" className="form-label">
                    Starting time
                  </label>

                  <input
                    id="startTime"
                    name="startTime"
                    required
                    type="time"
                    className="form-field"
                  />
                </div>

                <div>
                  <label htmlFor="endTime" className="form-label">
                    Ending time
                  </label>

                  <input
                    id="endTime"
                    name="endTime"
                    required
                    type="time"
                    className="form-field"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DONATION INFORMATION */}
        {type === "donation" && (
          <div className="rounded-xl border border-[#e6ebe5] p-4">
            <h3 className="mb-4 text-sm font-extrabold text-[#153b29]">
              Donation Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="goal" className="form-label">
                  Fundraising goal (৳)
                </label>

                <input
                  id="goal"
                  name="goal"
                  required
                  type="number"
                  min="1"
                  className="form-field"
                  placeholder="e.g. 50000"
                />
              </div>

              <div>
                <label htmlFor="beneficiary" className="form-label">
                  Beneficiary name
                </label>

                <input
                  id="beneficiary"
                  name="beneficiary"
                  required
                  maxLength={120}
                  className="form-field"
                  placeholder="Person or organization"
                />
              </div>
            </div>
          </div>
        )}

        {/* MULTIPLE IMAGE UPLOAD */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="form-label mb-0">Photos</label>

            <span className="text-[10px] text-[#89938c]">
              {images.length} selected
            </span>
          </div>

          <label className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-[#cbd9cc] bg-[#f8faf7] px-5 py-8 text-center transition hover:border-[#176b45] hover:bg-[#f0f6f0]">
            <FiUploadCloud className="text-3xl text-[#176b45]" />

            <span className="mt-3 text-xs font-extrabold text-[#153b29]">
              Choose photos to upload
            </span>

            <span className="mt-1 text-[10px] text-[#879188]">
              Select multiple JPG, PNG or WEBP images
            </span>

            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleImageUpload}
              className="sr-only"
            />
          </label>

          {/* IMAGE PREVIEWS */}
          {previews.length > 0 && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {previews.map((preview, index) => (
                <div
                  key={`${images[index]?.name}-${index}`}
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#e6ebe5]"
                >
                  <Image
                    src={preview}
                    alt={`Uploaded photo ${index + 1}`}
                    fill
                    unoptimized
                    className="object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    aria-label={`Remove image ${index + 1}`}
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#c9434b] shadow-md transition hover:bg-[#c9434b] hover:text-white"
                  >
                    <FiX size={16} />
                  </button>

                  {index === 0 && (
                    <span className="absolute bottom-2 left-2 rounded-md bg-[#176b45] px-2 py-1 text-[9px] font-bold !text-white">
                      Cover image
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          <p className="mt-2 flex items-center gap-1.5 text-[10px] text-[#89938c]">
            <FiImage />
            The first photo will be used as the post cover image.
          </p>
        </div>

        {/* REVIEW NOTICE */}
        <div className="flex gap-3 rounded-xl bg-[#fff7ed] p-4 text-[#a65a25]">
          <FiInfo className="mt-0.5 shrink-0" />

          <p className="text-xs leading-5">
            Your post will remain private while pending review. It will only
            appear publicly after an administrator approves it.
          </p>
        </div>

        {/* SUBMIT */}
        <button
          type="submit"
          className="btn-primary w-full !text-white"
        >
          <span className="!text-white">Submit for review</span>
        </button>

        {submitted && (
          <p className="rounded-xl bg-[#edf4ed] p-3 text-xs font-bold text-[#176b45]">
            Demo submission received. The backend submission and image upload
            workflow are not connected yet.
          </p>
        )}
      </form>
    </div>
  );
}
