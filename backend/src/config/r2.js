import { S3Client } from "@aws-sdk/client-s3";

let r2Client;

export function getR2Client() {
  if (r2Client) return r2Client;

  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } =
    process.env;

  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error("R2 environment variables are not configured.");
  }

  r2Client = new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });

  return r2Client;
}

export function getPublicFileUrl(key) {
  const baseUrl = process.env.R2_PUBLIC_URL;

  if (!baseUrl) {
    throw new Error("R2_PUBLIC_URL is not configured.");
  }

  const encodedKey = key
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  return `${baseUrl.replace(/\/+$/, "")}/${encodedKey}`;
}