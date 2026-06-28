"use client";

import { useState, useEffect } from "react";
import { Session } from "next-auth";
import { toast } from "sonner";
import MatchDialog from "@/components/MatchDialog";
import ViewMatchedDonationsDialog from "@/components/ViewMatchedDonationsDialog";
import EditRequestDialog from "@/components/EditRequestDialog";
import { Request } from "@/types/request";
import { Match, Offer } from "@/types/match";
import { formatDate, getStatusColor, getStatusLabel, getPriorityColor } from "@/lib/statusHelpers";
import RequestCard from "@/components/cards/RequestCard";
import MatchCard from "@/components/cards/MatchCard";
import MatchActionButtons from "@/components/actions/MatchActionButtons";

const PLACEHOLDER_IMAGE =
  "https://via.placeholder.com/400x400.png?text=Request+Item";

interface MyRequestsProps {
  session: Session | null;
}

export default function MyRequests({ session }: MyRequestsProps) {
  const [requests, setRequests] = useState<Request[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"open" | "matched" | "fulfilled">("open");
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [matchDialogOpen, setMatchDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedRequestForEdit, setSelectedRequestForEdit] = useState<Request | null>(null);
  const [viewDonationsDialogOpen, setViewDonationsDialogOpen] = useState(false);
  const [selectedRequestForDonations, setSelectedRequestForDonations] = useState<{id: string, name: string} | null>(null);
  const [requestsWithMatches, setRequestsWithMatches] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (session?.user?.id) {
      fetchMyRequests();
      fetchMyMatches();
      fetchMyOffers();
      checkNotifications();
      
      // Poll for new notifications every 30 seconds
      const interval = setInterval(() => {
        checkNotifications();
        fetchMyMatches(); // Also refresh matches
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
        const requestIds = new Set<string>(
          notifications
            .filter((n: any) => n.requestId && !n.readAt)
            .map((n: any) => n.requestId as string)
        );
        setRequestsWithMatches(requestIds);
      }
    } catch (e) {
      console.error("Failed to check notifications", e);
    }
  };

  const fetchMyRequests = async () => {
    try {
      if (!session?.user?.id) {
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/requests?requesterId=${session.user.id}`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch requests");
      }
      
      const data = await response.json();
      setRequests(data || []);
    } catch (err) {
      console.error("Error fetching requests:", err);
      toast.error("Failed to load requests", {
        description: "Please refresh the page to try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchMyMatches = async () => {
    try {
      if (!session?.user?.id) return;

      const response = await fetch(`/api/matches`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch matches");
      }
      
      const data = await response.json();
      setMatches(data || []);
    } catch (err) {
      console.error("Error fetching matches:", err);
    }
  };

  const fetchMyOffers = async () => {
    try {
      if (!session?.user?.id) return;

      // Get all offers for user's requests
      const allOffers: Offer[] = [];
      for (const request of requests) {
        try {
          const response = await fetch(`/api/requests/${request.id}/matches`);
          if (response.ok) {
            const data = await response.json();
            if (data.offers && data.offers.length > 0) {
              // Fetch donation details for each offer if it has donationId
              const offersWithDetails = await Promise.all(
                data.offers.map(async (offer: Offer) => {
                  if (offer.donationId) {
                    try {
                      const donationRes = await fetch(`/api/donations/${offer.donationId}`);
                      if (donationRes.ok) {
                        const donation = await donationRes.json();
                        return {
                          ...offer,
                          donation: {
                            name: donation.name,
                            pickupLocation: donation.pickupLocation,
                            category: donation.category,
                            itemPicture: donation.itemPicture,
                          },
                        };
                      }
                    } catch (e) {
                      console.error("Failed to fetch donation details", e);
                    }
                  }
                  return offer;
                })
              );
              allOffers.push(...offersWithDetails);
            }
          }
        } catch (e) {
          console.error(`Failed to fetch offers for request ${request.id}`, e);
        }
      }
      setOffers(allOffers);
    } catch (err) {
      console.error("Error fetching offers:", err);
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    try {
      const response = await fetch(`/api/offers/${offerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "accept" }),
      });

      if (!response.ok) {
        throw new Error("Failed to accept offer");
      }

      toast.success("Offer accepted!", {
        description: "The donor has been notified. You can now arrange the donation.",
      });
      
      fetchMyRequests();
      fetchMyMatches();
      fetchMyOffers();
    } catch (error) {
      console.error("Error accepting offer:", error);
      toast.error("Failed to accept offer", {
        description: "Please try again later.",
      });
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    if (!confirm("Are you sure you want to reject this offer?")) return;

    try {
      const response = await fetch(`/api/offers/${offerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject" }),
      });

      if (!response.ok) {
        throw new Error("Failed to reject offer");
      }

      toast.success("Offer rejected", {
        description: "The donor has been notified.",
      });
      
      fetchMyRequests();
      fetchMyMatches();
      fetchMyOffers();
    } catch (error) {
      console.error("Error rejecting offer:", error);
      toast.error("Failed to reject offer", {
        description: "Please try again later.",
      });
    }
  };

  const handleViewDonations = (requestId: string) => {
    const request = requests.find(r => r.id === requestId);
    if (request) {
      setSelectedRequestForDonations({ id: request.id, name: request.name });
      setViewDonationsDialogOpen(true);
    }
  };

  const handleEditRequest = (request: Request) => {
    setSelectedRequestForEdit(request);
    setEditDialogOpen(true);
  };

  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
    setSelectedRequestForEdit(null);
  };

  const handleEditSuccess = () => {
    fetchMyRequests();
    handleEditDialogClose();
  };

  const handleDonationsDialogClose = () => {
    setViewDonationsDialogOpen(false);
    setSelectedRequestForDonations(null);
    fetchMyRequests();
    fetchMyMatches();
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-blue-100 text-blue-800";
      case "MATCHED":
        return "bg-yellow-100 text-yellow-800";
      case "ACCEPTED":
        return "bg-green-100 text-green-800";
      case "FULFILLED":
      case "COMPLETED":
        return "bg-green-100 text-green-800";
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

  const getPriorityColor = (priority: Request["priority"]) => {
    switch (priority) {
      case "LOW":
        return "bg-gray-100 text-gray-800";
      case "MEDIUM":
        return "bg-blue-100 text-blue-800";
      case "HIGH":
        return "bg-orange-100 text-orange-800";
      case "URGENT":
        return "bg-red-100 text-red-800";
    }
  };

  const getFilteredRequests = (tab: typeof activeTab) => {
    switch (tab) {
      case "open":
        return requests.filter((r) => r.status === "OPEN");
      case "matched":
        return requests.filter((r) => r.status === "MATCHED");
      case "fulfilled":
        return requests.filter((r) => r.status === "CANCELLED" || r.status === "FULFILLED");
    }
  };

  const handleDelete = async (requestId: string) => {
    if (!confirm("Are you sure you want to delete this request?")) return;

    try {
      const response = await fetch(`/api/requests/${requestId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete request");
      }

      toast.success("Request deleted successfully!", {
        description: "The request has been removed from your list.",
      });
      fetchMyRequests(); // Refresh the list
    } catch (error) {
      console.error("Error deleting request:", error);
      toast.error("Failed to delete request", {
        description: "Please try again later.",
      });
    }
  };

  const handleUpdateStatus = async (requestId: string, newStatus: Request["status"]) => {
    try {
      const response = await fetch(`/api/requests/${requestId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!response.ok) {
        throw new Error("Failed to update request");
      }

      toast.success("Status updated!", {
        description: `Request status changed to ${newStatus.toLowerCase()}.`,
      });
      fetchMyRequests(); // Refresh the list
    } catch (error) {
      console.error("Error updating request:", error);
      toast.error("Failed to update status", {
        description: "Please try again later.",
      });
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading your requests...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-white p-6 rounded-3xl shadow-lg border border-gray-100 sm:w-4xl">
      <p className="text-gray-600">Manage your requests and view available donations.</p>

      {/* Info Banner */}
      <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <svg className="w-5 h-5 text-purple-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-purple-900 mb-1">How it works</h4>
            <p className="text-sm text-purple-800">
              When you accept a donor's offer, the request will move to <strong>Matched</strong> status. 
              You'll receive the donor's contact details to arrange the pickup.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-gray-200 text-black">
        {[
          { key: "open", label: "Open", count: getFilteredRequests("open").length },
          { key: "matched", label: "Matched", count: getFilteredRequests("matched").length },
          { key: "fulfilled", label: "Fulfilled", count: getFilteredRequests("fulfilled").length }
        ].map((tab) => (
          <button
            key={tab.key}
            className={`px-4 py-2 rounded-t-xl font-medium ${
              activeTab === tab.key ? "bg-purple-600 shadow text-white" : "text-gray-500"
            }`}
            onClick={() => setActiveTab(tab.key as typeof activeTab)}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* Request and Match Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {getFilteredRequests(activeTab).length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            <p>No items found in this category.</p>
          </div>
        ) : (
          <>
            {/* Render Requests */}
            {getFilteredRequests(activeTab).map((request) => {
              const hasMatches = requestsWithMatches.has(request.id);
              
              // If request is matched, show MatchCard with Mark as Complete button
              if(request.status === "MATCHED" || request.status === "FULFILLED") {
                return (
                  <MatchCard
                    key={request.id}
                    request={request}
                    formatDate={formatDate}
                    getStatusColor={getStatusColor}
                    getStatusLabel={getStatusLabel}
                    getPriorityColor={getPriorityColor}
                  >
                    <MatchActionButtons
                      matchId={request.id}
                      requestId={request.id}
                      status="ACCEPTED"
                      onViewDonations={handleViewDonations}
                    />
                  </MatchCard>
                );
              }
              
              // Otherwise show regular RequestCard
              return (
                <RequestCard
                  key={request.id}
                  request={request}
                  hasNotification={hasMatches}
                  onViewOffers={() => {
                    setSelectedRequest(request);
                    setMatchDialogOpen(true);
                  }}
                  onEdit={() => handleEditRequest(request)}
                  onDelete={() => handleDelete(request.id)}
                  formatDate={formatDate}
                  getStatusColor={getStatusColor}
                  getStatusLabel={getStatusLabel}
                  getPriorityColor={getPriorityColor}
                />
              );
            })}
          </>
        )}
      </div>

      {/* Match Dialog */}
      {selectedRequest && (
        <MatchDialog
          open={matchDialogOpen}
          onClose={() => {
            setMatchDialogOpen(false);
            setSelectedRequest(null);
          }}
          requestId={selectedRequest.id}
          requestName={selectedRequest.name}
          requestQuantity={selectedRequest.quantity}
          onMatchCreated={() => {
            fetchMyRequests();
            checkNotifications();
          }}
        />
      )}

      {/* Edit Request Dialog */}
      <EditRequestDialog
        request={selectedRequestForEdit}
        open={editDialogOpen}
        onClose={handleEditDialogClose}
        onSuccess={handleEditSuccess}
      />

      {/* View Matched Donations Dialog */}
      {selectedRequestForDonations && (
        <ViewMatchedDonationsDialog
          open={viewDonationsDialogOpen}
          onClose={handleDonationsDialogClose}
          requestId={selectedRequestForDonations.id}
          requestName={selectedRequestForDonations.name}
          onComplete={() => {
            fetchMyRequests();
            fetchMyMatches();
          }}
        />
      )}
    </div>
  );
}
