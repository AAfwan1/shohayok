
import PaymentResult from "@/components/donation/PaymentResult";

export default async function DonationCancelledPage({ searchParams }) {
  const params = await searchParams;
  const transaction = params?.transaction || "";

  return (
    <PaymentResult
      transaction={transaction}
      variant="cancelled"
    />
  );
}
