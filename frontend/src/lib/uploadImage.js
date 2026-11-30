
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function uploadImage(file, imageType = "profile") {
  if (!file || !(file instanceof File)) {
    throw new Error("Please select a valid image.");
  }

  if (!["profile", "cover", "post"].includes(imageType)) {
    throw new Error("Invalid image type.");
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Only JPG, PNG and WEBP images are supported.");
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE) {
    throw new Error("Image size must not exceed 5MB.");
  }

  const response = await fetch(
    `${API_URL}/api/uploads/profile-image`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        imageType,
        contentType: file.type,
        size: file.size,
      }),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to prepare image upload.");
  }

  const { uploadUrl, publicUrl, headers } = data.data;

  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    headers,
    body: file,
  });

  if (!uploadResponse.ok) {
    throw new Error("Image upload failed. Please try again.");
  }

  return publicUrl;
}
