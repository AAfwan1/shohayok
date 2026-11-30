import EmptyState from "./EmptyState";

export default function DonationsTab() {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold text-[#153b29]">
        Donation records
      </h2>
      <p className="mt-1 mb-5 text-sm text-gray-500">
        Successful contributions to your donation requests.
      </p>

      <EmptyState
        title="Donation records are not available yet"
        description="Donation and payment records will appear here after the backend payment system is integrated."
      />
    </section>
  );
}