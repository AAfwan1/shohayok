
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import AdminLayout from "@/components/admin/AdminLayout";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export default async function Layout({ children }) {
  const cookieStore = await cookies();

  const cookieHeader = cookieStore
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");

  if (!cookieHeader) notFound();

  let user = null;

  try {
    const response = await fetch(`${API_URL}/api/auth/me`, {
      method: "GET",
      headers: {
        Cookie: cookieHeader,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) notFound();

    const data = await response.json();
    user = data?.data?.user || null;
  } catch {
    notFound();
  }

  const role = String(user?.role || "").toLowerCase();

  if (!["admin", "modaretor"].includes(role)) {
    notFound();
  }

  return <AdminLayout>{children}</AdminLayout>;
}
