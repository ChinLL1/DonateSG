"use client";

import { useState, useEffect, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Plus, Search, Package, MapPin } from "lucide-react";
import TabButtons from "@/components/TabButtons";
import AddDonationForm from "@/components/AddDonationForm";
import RequestList from "@/components/RequestList";
import MyDonations from "@/components/MyDonations";
import dynamic from 'next/dynamic';

// Dynamically import the map component with SSR disabled
const DonationCentresMap = dynamic(
  () => import('@/components/DonationCentresMap'),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-96 flex items-center justify-center bg-gray-100 rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    )
  }
);

function DonorContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  
  const [activeTab, setActiveTab] = useState<"donate" | "my-donations" | "requests" | "map">("donate");

  // Set tab from URL parameter on mount
  useEffect(() => {
    if (tabParam === "my-donations" || tabParam === "requests" || tabParam === "map") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleDonationSuccess = () => {
    // Switch to My Donations tab and refresh
    setActiveTab("my-donations");
  };

  return (
    <div className="bg-blue-50 h-full min-h-screen pb-16">
    <section className="py-8 sm:py-16 container mx-auto px-4 sm:px-6 relative z-10">
      <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-8 sm:mb-12 text-center">
        Welcome back, {session?.user?.name || session?.user?.email}!
      </h2>

      {/* Tabs */}
      <TabButtons 
        tabs={[
          { id: "donate", label: "Add Donation", icon: Plus },
          { id: "requests", label: "Browse Requests", icon: Search },
          { id: "my-donations", label: "My Donations", icon: Package },
          { id: "map", label: "Find Centres", icon: MapPin }
        ]}
        activeTab={activeTab} 
        onTabChange={(tab) => setActiveTab(tab as "donate" | "my-donations" | "requests" | "map")} 
      />

      {/* Tab Content */}
      <div className="space-y-8 justify-center items-center flex flex-col">
        {activeTab === "donate" && <AddDonationForm onSuccess={handleDonationSuccess} />}
        {activeTab === "requests" && <RequestList />}
        {activeTab === "my-donations" && <MyDonations session={session} key={activeTab} />}
        {activeTab === "map" && (
          <div className="w-full max-w-7xl">
            <DonationCentresMap />
          </div>
        )}
      </div>
    </section>
    </div>
  );
}

export default function Donor() {
  return (
    <Suspense fallback={
      <div className="bg-blue-50 h-full min-h-screen pb-16 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    }>
      <DonorContent />
    </Suspense>
  );
}
