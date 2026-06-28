"use client";

import { useState, useEffect, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { FilePlus, FileText } from "lucide-react";
import AddRequestForm from "@/components/AddRequestForm";
import MyRequests from "@/components/MyRequests";
import TabButtons from "@/components/TabButtons";

function RequesterContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  
  const [activeTab, setActiveTab] = useState<"request" | "my-requests">("request");

  // Set tab from URL parameter on mount
  useEffect(() => {
    if (tabParam === "my-requests") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const handleRequestSuccess = () => {
    // Switch to My Requests tab
    setActiveTab("my-requests");
  };

  return (
    <div className="bg-purple-50 h-full min-h-screen pb-16">
      <section className="py-16 container mx-auto px-6 relative z-10">
      <h2 className="text-5xl font-bold text-gray-900 mb-12 text-center">
        Welcome back, {session?.user?.name || session?.user?.email}!
      </h2>

      {/* Tabs */}
      <TabButtons
        tabs={[
          { id: "request", label: "Create Request", icon: FilePlus },
          { id: "my-requests", label: "My Requests", icon: FileText },
        ]}
        activeTab={activeTab}
        onTabChange={(tab: string) => setActiveTab(tab as "request" | "my-requests")}
        color="purple"
      />

      {/* Tab Content */}
      <div className="space-y-8 justify-center items-center flex flex-col">
        {activeTab === "request" && <AddRequestForm onSuccess={handleRequestSuccess} />}
        {activeTab === "my-requests" && <MyRequests session={session} key={activeTab} />}
      </div>
    </section>
    </div>
    
  );
}

export default function Requester() {
  return (
    <Suspense fallback={
      <div className="bg-purple-50 h-full min-h-screen pb-16 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    }>
      <RequesterContent />
    </Suspense>
  );
}