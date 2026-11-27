
"use client";

import { useEffect, useState } from "react";
import { FiCamera, FiImage } from "react-icons/fi";

export default function ProfileImageEditor({
  label,
  image,
  type,
  onChange,
}) {
  const [preview, setPreview] = useState(image || "");

  useEffect(() => {
    setPreview(image || "");
  }, [image]);

  const handleChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    onChange(file, objectUrl);
  };

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const isCover = type === "cover";

  return (
    <div>
      <p className="mb-3 text-sm font-medium text-gray-700">{label}</p>

      <label className="group relative block cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
        <div
          className={
            isCover
              ? "h-36 sm:h-44"
              : "flex h-36 items-center justify-center"
          }
        >
          {preview ? (
            <img
              src={preview}
              alt={label}
              className={
                isCover
                  ? "h-full w-full object-cover"
                  : "h-32 w-32 rounded-full object-cover"
              }
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-gray-400">
              <FiImage size={28} />
              <span className="text-xs">Choose an image</span>
            </div>
          )}
        </div>

        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/30">
          <span className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-medium text-gray-800 opacity-0 shadow transition group-hover:opacity-100">
            <FiCamera />
            Change image
          </span>
        </div>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          className="hidden"
        />
      </label>

      <p className="mt-2 text-xs text-gray-400">
        JPG, PNG or WebP. Maximum 5 MB.
      </p>
    </div>
  );
}
