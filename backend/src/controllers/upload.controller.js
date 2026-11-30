
import { randomUUID } from "node:crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { getR2Client, getPublicFileUrl } from "../config/r2.js";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const IMAGE_TYPES = ["profile", "cover", "post"];

export async function createProfileImageUpload(req, res) {
  try {
    const { imageType, contentType, size } = req.body;

    if (!IMAGE_TYPES.includes(imageType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid image type.",
      });
    }

    if (!ALLOWED_IMAGES[contentType]) {
      return res.status(400).json({
        success: false,
        message: "Unsupported image format.",
      });
    }

    if (
      !Number.isInteger(size) ||
      size <= 0 ||
      size > MAX_IMAGE_SIZE
    ) {
      return res.status(400).json({
        success: false,
        message: "Image must be smaller than 5MB.",
      });
    }

    const bucket = process.env.R2_BUCKET_NAME;

    if (!bucket) {
      throw new Error("R2_BUCKET_NAME is not configured.");
    }

    const extension = ALLOWED_IMAGES[contentType];
    const userId = req.user.id;

    const key =
      imageType === "post"
        ? `posts/${userId}/${randomUUID()}.${extension}`
        : `users/${userId}/${imageType}/${randomUUID()}.${extension}`;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: size,
      CacheControl: "public, max-age=31536000, immutable",
    });

    const uploadUrl = await getSignedUrl(
      getR2Client(),
      command,
      { expiresIn: 300 }
    );

    const publicUrl = getPublicFileUrl(key);

    return res.status(201).json({
      success: true,
      data: {
        uploadUrl,
        publicUrl,
        key,
        method: "PUT",
        headers: {
          "Content-Type": contentType,
        },
      },
    });
  } catch (error) {
    console.error("Image upload URL error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to prepare image upload.",
    });
  }
}
