
"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import dynamic from "next/dynamic";

import DashboardHeader from "@/components/dashboard/DashboardHeader";
import DashboardTabs from "@/components/dashboard/DashboardTabs";

const tabLoading = () => (
  <div className="rounded-2xl border border-[#e1ebe3] bg-white p-8 text-center text-sm text-gray-500">
    Loading...
  </div>
);

const MyPostsTab = dynamic(
  () => import("@/components/dashboard/MyPostsTab"),
  { loading: tabLoading }
);

const InterestedPeopleTab = dynamic(
  () => import("@/components/dashboard/InterestedPeopleTab"),
  { loading: tabLoading }
);

const DonationsTab = dynamic(
  () => import("@/components/dashboard/DonationsTab"),
  { loading: tabLoading }
);

const WithdrawalsTab = dynamic(
  () => import("@/components/dashboard/WithdrawalsTab"),
  { loading: tabLoading }
);

export default function DashboardPage() {
  const { id: userId } = useParams();
  const profile = useSelector((state) => state.user?.profile);

  const [activeTab, setActiveTab] = useState("My Posts");

  return (
    <main className="min-h-screen bg-[#f8faf7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <DashboardHeader
          profile={profile}
          userId={userId}
        />

        <DashboardTabs
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        <section>
          {activeTab === "My Posts" && <MyPostsTab />}

          {activeTab === "Interested People" && (
            <InterestedPeopleTab />
          )}

          {activeTab === "Donations" && <DonationsTab />}

          {activeTab === "Withdrawals" && (
            <WithdrawalsTab userId={userId} />
          )}
        </section>
      </div>
    </main>
  );
}
