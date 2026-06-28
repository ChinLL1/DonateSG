"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, MapPin, User, Mail, Phone, CheckCircle } from "lucide-react";

interface Donation {
  id: string;
  name: string;
  description: string;
  quantity: number;
  pickupLocation: string;
  category: string;
  itemPicture?: string | null;
  status: string;
  matchStatus: string;
  donor: {
    id: string;
    name: string | null;
    email: string | null;
    phone?: string | null;
  };
}

interface Match {
  id: string;
  donationId: string;
  requestId: string;
  quantityMatched: number;
  status: string;
  createdAt: string;
  donation: Donation;
}

interface ViewMatchedDonationsDialogProps {
  requestId: string;
  requestName: string;
  open: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export default function ViewMatchedDonationsDialog({
  requestId,
  requestName,
  open,
  onClose,
  onComplete,
}: ViewMatchedDonationsDialogProps) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);
  const [completingMatchId, setCompletingMatchId] = useState<string | null>(null);

  useEffect(() => {
    if (open && requestId) {
      fetchMatches();
    }
  }, [open, requestId]);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/matches?requestId=${requestId}`);
      if (res.ok) {
        const data = await res.json();
        // Include both matches and offers for this request (treat offers same as donations)
        // Include ACCEPTED and COMPLETED statuses
        const requestMatches = data.filter(
          (item: any) => {
            // For regular matches, check requestId
            if (item.type === 'match') {
              return item.requestId === requestId && (item.status === 'ACCEPTED' || item.status === 'COMPLETED');
            }
            // For offers, check requestId and status
            if (item.type === 'offer') {
              return item.requestId === requestId && (item.status === 'ACCEPTED' || item.status === 'COMPLETED');
            }
            return false;
          }
        );
        
        // Transform offers to look like matches for consistent display
        const transformedMatches = requestMatches.map((item: any) => {
          if (item.type === 'offer') {
            return {
              id: item.id,
              donationId: item.offerId, // Use offerId as donationId
              requestId: requestId,
              quantityMatched: item.quantityMatched,
              status: item.status,
              createdAt: item.createdAt,
              isOffer: true, // Mark this as an offer
              donation: {
                id: item.id,
                name: `Direct Offer from ${item.offer.donor.name || 'Donor'}`,
                description: item.offer.message,
                quantity: item.quantityMatched,
                pickupLocation: 'Arranged with donor',
                category: 'Offer',
                itemPicture: null,
                status: item.status,
                matchStatus: item.status,
                donor: {
                  id: item.id,
                  name: item.offer.donor.name,
                  email: item.offer.donor.email,
                  phone: null,
                },
              },
            };
          }
          return { ...item, isOffer: false }; // Mark regular matches
        });
        
        setMatches(transformedMatches);
      } else {
        throw new Error("Failed to fetch matches");
      }
    } catch (e) {
      console.error("Failed to fetch matches", e);
      toast.error("Failed to load matched donations");
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async (matchId: string) => {
    if (!confirm("Mark this donation as complete? The donor will be notified.")) return;

    setCompletingMatchId(matchId);
    try {
      // Find if this is an offer or a match
      const item = matches.find(m => m.id === matchId);
      const isOffer = (item as any)?.isOffer;
      
      // Call the appropriate API endpoint
      const endpoint = isOffer ? `/api/offers/${matchId}` : `/api/matches/${matchId}`;
      const body = isOffer ? JSON.stringify({ action: "complete" }) : undefined;
      
      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: isOffer ? { "Content-Type": "application/json" } : undefined,
        body: body,
      });

      if (!res.ok) {
        throw new Error("Failed to mark as complete");
      }

      toast.success("Donation marked as complete!");
      
      // First update local state immediately for UI responsiveness
      const updatedMatches = matches.map(m => 
        m.id === matchId ? { ...m, status: "COMPLETED" } : m
      );
      setMatches(updatedMatches);
      
      // Check if all matches are completed AFTER this update
      const allCompleted = updatedMatches.every(m => m.status === "COMPLETED");
      
      // Then refresh from server to get accurate data
      await fetchMatches();
      
      if (allCompleted) {
        toast.success("All donations completed! Request fulfilled.", {
          description: "Your request has been marked as fulfilled.",
        });
        // Update request status to FULFILLED
        try {
          await fetch(`/api/requests/${requestId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "FULFILLED" }),
          });
        } catch (err) {
          console.error("Failed to update request status", err);
        }
      }
      
      onComplete?.();
    } catch (e) {
      console.error("Failed to mark as complete", e);
      toast.error("Failed to mark as complete");
    } finally {
      setCompletingMatchId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "ACCEPTED":
        return "bg-blue-100 text-blue-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const completedCount = matches.filter(m => m.status === "COMPLETED").length;
  const totalCount = matches.length;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">
            Matched Donations for "{requestName}"
          </DialogTitle>
          <DialogDescription>
            View all donations matched with your request. Mark each donation as complete once received.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading matched donations...</p>
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium mb-2">No matched donations</p>
            <p className="text-sm text-gray-500">
              No donations have been matched with this request yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Progress Indicator */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-purple-900">
                  Completion Progress
                </span>
                <span className="text-sm font-bold text-purple-900">
                  {completedCount} / {totalCount}
                </span>
              </div>
              <div className="w-full bg-purple-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(completedCount / totalCount) * 100}%` }}
                />
              </div>
            </div>

            {/* Matched Donations List */}
            {matches.map((match) => {
              const donation = match.donation;
              const isCompleted = match.status === "COMPLETED";

              return (
                <div
                  key={match.id}
                  className={`border rounded-xl p-4 ${
                    isCompleted
                      ? "border-green-300 bg-green-50"
                      : "border-gray-200 hover:border-purple-300"
                  } transition-all`}
                >
                  <div className="flex gap-4">
                    {/* Donation Image */}
                    {donation.itemPicture && (
                      <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                        <img
                          src={donation.itemPicture}
                          alt={donation.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    {/* Donation Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-lg text-gray-900 truncate">
                            {donation.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <Badge variant="outline" className="text-xs">
                              {donation.category}
                            </Badge>
                            <Badge className={`text-xs ${getStatusColor(match.status)}`}>
                              {match.status}
                            </Badge>
                          </div>
                        </div>

                        {isCompleted && (
                          <CheckCircle className="w-8 h-8 text-green-600 shrink-0" />
                        )}
                      </div>

                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {donation.description}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                        <div className="flex items-center gap-1">
                          <Package className="w-3.5 h-3.5" />
                          <span>Qty: {match.quantityMatched}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          <span className="truncate">{donation.pickupLocation}</span>
                        </div>
                      </div>

                      {/* Donor Contact Info */}
                      {(match.status === "ACCEPTED" || match.status === "COMPLETED") && (
                        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <p className="text-sm font-medium text-gray-900 mb-2">
                            Donor Contact Information
                          </p>
                          <div className="text-sm text-gray-600 space-y-1">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4" />
                              <span>{donation.donor.name || "N/A"}</span>
                            </div>
                            {donation.donor.email && (
                              <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                <a
                                  href={`mailto:${donation.donor.email}`}
                                  className="text-blue-600 hover:underline"
                                >
                                  {donation.donor.email}
                                </a>
                              </div>
                            )}
                            {donation.donor.phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4" />
                                <a
                                  href={`tel:${donation.donor.phone}`}
                                  className="text-blue-600 hover:underline"
                                >
                                  {donation.donor.phone}
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Action Button */}
                      {match.status === "ACCEPTED" && !isCompleted && (
                        <div className="mt-3">
                          <Button
                            onClick={() => handleMarkComplete(match.id)}
                            disabled={completingMatchId === match.id}
                            size="sm"
                            className="w-full"
                          >
                            {completingMatchId === match.id
                              ? "Marking Complete..."
                              : "Mark as Complete"}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-4 border-t">
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
