
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FiImage, FiPlus, FiX } from "react-icons/fi";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_IMAGES = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function PostImageUpload({
  images = [],
  setImages,
  disabled = false,
  onError,
}) {
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    const nextPreviews = images.map((item) => {
      if (typeof item === "string") {
        return { src: item, isFile: false };
      }

      if (typeof File !== "undefined" && item instanceof File) {
        return {
          src: URL.createObjectURL(item),
          isFile: true,
          file: item,
        };
      }

      return null;
    }).filter(Boolean);

    setPreviews(nextPreviews);

    return () => {
      nextPreviews.forEach((preview) => {
        if (preview.isFile) URL.revokeObjectURL(preview.src);
      });
    };
  }, [images]);

  const handleFiles = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = "";

    if (!selectedFiles.length) return;

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        onError?.("Only JPG, PNG and WEBP images are supported.");
        return;
      }

      if (file.size <= 0 || file.size > MAX_IMAGE_SIZE) {
        onError?.("Each image must be smaller than 5MB.");
        return;
      }
    }

    if (images.length + selectedFiles.length > MAX_IMAGES) {
      onError?.("You can upload a maximum of 5 images.");
      return;
    }

    onError?.("");
    setImages((previous) => [...previous, ...selectedFiles]);
  };

  const removeImage = (index) => {
    setImages((previous) =>
      previous.filter((_, currentIndex) => currentIndex !== index)
    );

    onError?.("");
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Post images</h3>
        <span className="text-xs text-gray-500">
          {images.length}/{MAX_IMAGES}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {previews.map((preview, index) => (
          <div
            key={`${preview.src}-${index}`}
            className="relative aspect-[4/3] overflow-hidden rounded-xl bg-gray-100"
          >
            <Image
              src={preview.src}
              alt={`Post image ${index + 1}`}
              fill
              unoptimized
              className="object-cover"
              sizes="(max-width: 640px) 50vw, 200px"
            />

            {index === 0 && (
              <span className="absolute bottom-2 left-2 rounded-md bg-black/65 px-2 py-1 text-xs text-white">
                Cover
              </span>
            )}

            <button
              type="button"
              disabled={disabled}
              onClick={() => removeImage(index)}
              className="absolute right-2 top-2 rounded-full bg-black/65 p-1.5 text-white hover:bg-black disabled:opacity-50"
              aria-label="Remove image"
            >
              <FiX size={15} />
            </button>
          </div>
        ))}

        {images.length < MAX_IMAGES && (
          <label
            className={`flex aspect-[4/3] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 text-gray-500 transition hover:border-green-500 hover:bg-green-50 ${
              disabled ? "pointer-events-none opacity-50" : ""
            }`}
          >
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={disabled}
              onChange={handleFiles}
              className="hidden"
            />

            {images.length === 0 ? (
              <FiImage size={25} />
            ) : (
              <FiPlus size={25} />
            )}

            <span className="mt-2 text-sm font-medium">Add images</span>
            <span className="mt-1 text-xs">
              JPG, PNG, WEBP · Max 5MB
            </span>
          </label>
        )}
      </div>
    </div>
  );
}
