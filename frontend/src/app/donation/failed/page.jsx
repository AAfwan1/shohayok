
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import PaymentResult from "@/components/donation/PaymentResult";

function FailedContent() {
  const searchParams = useSearchParams();
  const transaction = searchParams.get("transaction") || "";

  return (
    <PaymentResult
      transaction={transaction}
      variant="failed"
    />
  );
}

export default function DonationFailedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[75vh] items-center justify-center bg-[#f7faf8]">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-[#176b45]" />
        </div>
      }
    >
      <FailedContent />
    </Suspense>
  );
}
