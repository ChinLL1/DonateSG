"use client";

import { useState, useEffect } from "react";
import { Session } from "next-auth";
import { toast } from "sonner";
import { Package, MapPin, Tag, Calendar } from "lucide-react";
import { Donation } from "@/types/donation";
import { Offer } from "@/types/match";
import { formatDate, getStatusColor, getStatusLabel } from "@/lib/statusHelpers";
import { getPlaceholderImage } from "@/lib/placeholders";
import DonationCard from "@/components/cards/DonationCard";
import OfferCard from "@/components/cards/OfferCard";
import DonorOfferStatus from "@/components/actions/DonorOfferStatus";
import EditDonationDialog from "@/components/EditDonationDialog";
import DonationMatchesDialog from "@/components/DonationMatchesDialog";

interface MyDonationsProps {
  session: Session | null;
}

export default function MyDonations({ session }: MyDonationsProps) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"active" | "reserved" | "completed">("active");
  const [editingDonation, setEditingDonation] = useState<Donation | null>(null);
  const [viewingMatches, setViewingMatches] = useState<{ id: string; name: string } | null>(null);
  const [donationsWithMatches, setDonationsWithMatches] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (session?.user?.id) {
      fetchMyDonations();
      fetchMyOffers();
      checkNotifications();
      
      // Poll for new notifications every 30 seconds
      const interval = setInterval(() => {
        checkNotifications();
        fetchMyOffers(); // Also refresh offers
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [session]);

  const checkNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const notifications = await res.json();
        const donationIds = new Set<string>(
          notifications
            .filter((n: any) => n.donationId && !n.readAt)
            .map((n: any) => n.donationId as string)
        );
        setDonationsWithMatches(donationIds);
      }
    } catch (e) {
      console.error("Failed to check notifications", e);
    }
  };

  const fetchMyDonations = async () => {
    try {
      if (!session?.user?.id) {
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/donations?donorId=${session.user.id}`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch donations");
      }
      
      const data = await response.json();
      setDonations(data || []);
    } catch (err) {
      console.error("Error fetching donations:", err);
      toast.error("Failed to load donations", {
        description: "Please refresh the page to try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMyOffers = async () => {
    try {
      if (!session?.user?.id) return;

      const response = await fetch(`/api/notifications/offer-help`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch offers");
      }
      
      const data = await response.json();
      
      // Fetch request details for each offer
      const offersWithRequests = await Promise.all(
        data.map(async (offer: Offer) => {
          try {
            const reqResponse = await fetch(`/api/requests/${offer.requestId}`);
            if (reqResponse.ok) {
              const request = await reqResponse.json();
              return {
                ...offer,
                request: {
                  name: request.name,
                  pickupLocation: request.pickupLocation,
                  category: request.category,
                  itemPicture: request.itemPicture,
                },
              };
            }
            return offer;
          } catch (e) {
            return offer;
          }
        })
      );
      
      setOffers(offersWithRequests || []);
    } catch (err) {
      console.error("Error fetching offers:", err);
    }
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-green-100 text-green-800";
      case "MATCHED":
        return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED":
        return "bg-green-100 text-green-800";
      case "FULFILLED":
      case "COMPLETED":
        return "bg-blue-100 text-blue-800";
      case "CANCELLED":
        return "bg-gray-100 text-gray-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      case "PENDING":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "OPEN":
        return "Open";
      case "MATCHED":
        return "Matched";
      case "ACCEPTED":
        return "Accepted";
      case "FULFILLED":
        return "Fulfilled";
      case "COMPLETED":
        return "Completed";
      case "CANCELLED":
        return "Cancelled";
      case "REJECTED":
        return "Rejected";
      case "PENDING":
        return "Pending";
      default:
        return status;
    }
  };

  const getFilteredDonations = (tab: typeof activeTab) => {
    switch (tab) {
      case "active":
        return donations.filter((d) => d.status === "OPEN");
      case "reserved":
        return donations.filter((d) => d.status === "MATCHED");
      case "completed":
        return donations.filter((d) => d.status === "FULFILLED" || d.status === "CANCELLED");
    }
  };

  const getFilteredOffers = (tab: typeof activeTab) => {
    switch (tab) {
      case "reserved":
        return offers.filter((o) => o.status === "PENDING" || o.status === "ACCEPTED");
      case "completed":
        return offers.filter((o) => o.status === "REJECTED" || o.status === "COMPLETED");
      default:
        return [];
    }
  };

  const handleDelete = async (donationId: string) => {
    if (!confirm("Are you sure you want to delete this donation?")) return;

    try {
      const response = await fetch(`/api/donations/${donationId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete donation");
      }

      toast.success("Donation deleted successfully!", {
        description: "The donation has been removed from your list.",
      });
      fetchMyDonations(); // Refresh the list
    } catch (error) {
      console.error("Error deleting donation:", error);
      toast.error("Failed to delete donation", {
        description: "Please try again later.",
      });
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your donations...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-white p-6 rounded-3xl shadow-lg border border-gray-100 sm:w-4xl">
      <p className="text-gray-600">Manage your donated items and view interested receivers.</p>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-blue-900 mb-1">How it works</h4>
            <p className="text-sm text-blue-800">
              When a requester accepts your donation, it will automatically move to <strong>Matched</strong> status. 
              You'll receive a notification with their contact details to arrange the donation.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200 text-black">
        {[
          { key: "active", label: "Open", count: getFilteredDonations("active").length },
          { key: "reserved", label: "Matched", count: getFilteredDonations("reserved").length + getFilteredOffers("reserved").length },
          { key: "completed", label: "Fulfilled", count: getFilteredDonations("completed").length + getFilteredOffers("completed").length }
        ].map((tab) => (
          <button
            key={tab.key}
            className={`px-4 py-2 rounded-t-xl font-medium ${
              activeTab === tab.key ? "bg-blue-600 shadow text-white" : "text-gray-500"
            }`}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Donation and Offer Grid/List */}
      {activeTab === "reserved" ? (
        // List format for matched items
        <div className="space-y-3">
          {getFilteredDonations(activeTab).length === 0 && getFilteredOffers(activeTab).length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No items found in this category.</p>
            </div>
          ) : (
            <>
              {/* Render Donations in list format */}
              {getFilteredDonations(activeTab).map((donation) => (
                <div
                  key={donation.id}
                  className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow"
                >
                  {/* Image */}
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <img
                      src={donation.itemPicture || getPlaceholderImage(donation.category)}
                      alt={donation.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 truncate">{donation.name}</h4>
                    <p className="text-sm text-gray-600 truncate">{donation.description}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Package className="w-3 h-3" />
                        Qty: {donation.quantity}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {donation.pickupLocation}
                      </span>
                      <span className="flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {donation.category}
                      </span>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex-shrink-0">
                    {donation.matchStatus && (
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(donation.matchStatus)}`}>
                        {getStatusLabel(donation.matchStatus)}
                      </span>
                    )}
                  </div>

                  {/* Date */}
                  <div className="flex-shrink-0 text-sm text-gray-500">
                    {formatDate(donation.createdAt)}
                  </div>
                </div>
              ))}

              {/* Render Offers in list format */}
              {getFilteredOffers(activeTab).map((offer) => (
                <div
                  key={offer.id}
                  className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md transition-shadow"
                >
                  {/* Image */}
                  {offer.donation && (
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      <img
                        src={offer.donation.itemPicture || getPlaceholderImage(offer.donation.category)}
                        alt={offer.donation.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-gray-900 truncate">
                      {offer.donation?.name || offer.request?.name || "Offer"}
                    </h4>
                    <p className="text-sm text-gray-600 truncate">{offer.message}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Package className="w-3 h-3" />
                        Qty: {offer.quantity}
                      </span>
                      {offer.donation && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {offer.donation.pickupLocation}
                        </span>
                      )}
                      {offer.donation && (
                        <span className="flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          {offer.donation.category}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex-shrink-0">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(offer.status)}`}>
                      {getStatusLabel(offer.status)}
                    </span>
                  </div>

                  {/* Date */}
                  <div className="flex-shrink-0 text-sm text-gray-500">
                    {formatDate(offer.createdAt)}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      ) : (
        // Card grid format for other tabs
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {getFilteredDonations(activeTab).length === 0 && getFilteredOffers(activeTab).length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <p>No items found in this category.</p>
            </div>
          ) : (
            <>
              {/* Render Donations */}
              {getFilteredDonations(activeTab).map((donation) => (
                <DonationCard
                  key={donation.id}
                  donation={donation}
                  hasNotification={donationsWithMatches.has(donation.id)}
                  onViewMatches={() => setViewingMatches({ id: donation.id, name: donation.name })}
                  onEdit={() => setEditingDonation(donation)}
                  onDelete={() => handleDelete(donation.id)}
                  formatDate={formatDate}
                  getStatusColor={getStatusColor}
                  getStatusLabel={getStatusLabel}
                />
              ))}
              
              {/* Render Completed Offers in card format */}
              {activeTab === "completed" && getFilteredOffers(activeTab).map((offer) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  formatDate={formatDate}
                  getStatusColor={getStatusColor}
                  getStatusLabel={getStatusLabel}
                />
              ))}
            </>
          )}
        </div>
      )}

      {/* Edit Donation Dialog */}
      <EditDonationDialog
        donation={editingDonation}
        open={!!editingDonation}
        onClose={() => setEditingDonation(null)}
        onSuccess={() => {
          fetchMyDonations();
          setEditingDonation(null);
        }}
      />

      {/* View Matches Dialog */}
      {viewingMatches && (
        <DonationMatchesDialog
          donationId={viewingMatches.id}
          donationName={viewingMatches.name}
          open={!!viewingMatches}
          onClose={() => setViewingMatches(null)}
          onMatchProposed={fetchMyDonations}
        />
      )}
    </div>
  );
}
