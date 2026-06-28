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
import { Package, MapPin, AlertCircle, User, Mail, Phone } from "lucide-react";
import { getPlaceholderImage } from "@/lib/placeholders";

interface Match {
  id: string;
  donationId: string;
  requestId: string;
  quantityMatched: number;
  similarityScore: number;
  status: string;
  createdAt: string;
  request: {
    id: string;
    name: string;
    description: string;
    quantity: number;
    pickupLocation: string;
    priority: string;
    status: string;
    itemPicture?: string | null;
    category?: string;
    requester: {
      id: string;
      name: string | null;
      email: string | null;
      phone?: string | null;
    };
  } | null;
}

interface DonationMatchesDialogProps {
  donationId: string;
  donationName: string;
  open: boolean;
  onClose: () => void;
  onMatchProposed?: () => void;
}

export default function DonationMatchesDialog({
  donationId,
  donationName,
  open,
  onClose,
  onMatchProposed,
}: DonationMatchesDialogProps) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && donationId) {
      fetchMatches();
    }
  }, [open, donationId]);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/donations/${donationId}/matches`);
      if (res.ok) {
        const data = await res.json();
        console.log("Fetched matches data:", data);
        // Filter out matches where the request is fulfilled
        const activeMatches = (data.matches || []).filter((match: Match) => {
          return match.request && match.request.status !== 'FULFILLED';
        });
        setMatches(activeMatches);
      } else {
        throw new Error("Failed to fetch matches");
      }
    } catch (e) {
      console.error("Failed to fetch matches", e);
      toast.error("Failed to load matches");
    } finally {
      setLoading(false);
    }
  };

  const handleProposeMatch = async (requestId: string) => {
    try {
      const res = await fetch(`/api/donations/${donationId}/propose-match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Match proposal sent to requester!");
        // Refresh matches
        fetchMatches();
        // Trigger notification refresh
        window.dispatchEvent(new CustomEvent('refreshNotifications'));
        // Call the callback to refresh donations list (updates donation status/tab)
        if (onMatchProposed) {
          onMatchProposed();
        }
        // Close the dialog
        onClose();
      } else {
        toast.error(data.error || "Failed to propose match");
      }
    } catch (e) {
      console.error("Failed to propose match", e);
      toast.error("Failed to send match proposal");
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "URGENT":
        return "bg-red-100 text-red-800 border-red-300";
      case "HIGH":
        return "bg-orange-100 text-orange-800 border-orange-300";
      case "MEDIUM":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "LOW":
        return "bg-green-100 text-green-800 border-green-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Matches for "{donationName}"</DialogTitle>
          <DialogDescription>
            These are the requests that have been matched with your donation. 
            Contact information is shown for accepted matches.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Finding matches...</p>
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center py-12">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 font-medium mb-2">No matches yet</p>
            <p className="text-sm text-gray-500">
              Your donation hasn't been matched with any requests yet.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {matches.map((match) => {
              const request = match.request;
              if (!request) return null;

              return (
                <div
                  key={match.id}
                  className={`border rounded-xl p-4 transition-all ${
                    match.status === "ACCEPTED"
                      ? "border-green-500 bg-green-50"
                      : "border-gray-200 hover:border-blue-300"
                  }`}
                >
                  <div className="flex gap-4">
                    <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                      <img
                        src={request.itemPicture || getPlaceholderImage(request.category || 'OTHER')}
                        alt={request.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-lg">{request.name}</h4>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {request.category && (
                              <Badge variant="outline" className="text-xs">
                                {request.category}
                              </Badge>
                            )}
                            <Badge className={`text-xs border ${getPriorityColor(request.priority)}`}>
                              {request.priority}
                            </Badge>
                            <Badge variant="outline" className="text-xs bg-green-50 border-green-300 text-green-700">
                              Match: {(match.similarityScore * 100).toFixed(0)}%
                            </Badge>
                          </div>
                        </div>
                        <div className="text-sm text-gray-600">
                          <Package className="inline w-4 h-4 mr-1" />
                          Matched: {match.quantityMatched}
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {request.description}
                      </p>

                      <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                        <div className="flex items-center gap-1">
                          <Package className="w-3.5 h-3.5" />
                          <span>Requested: {request.quantity}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          <span className="truncate">{request.pickupLocation}</span>
                        </div>
                      </div>

                      {match.status === "ACCEPTED" && request.requester && (
                        <div className="mt-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                          <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Requester Contact Information
                          </h5>
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-500" />
                              <span className="font-medium">Name:</span>
                              <span>{request.requester.name || "Not provided"}</span>
                            </div>
                            {request.requester.email && (
                              <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">Email:</span>
                                <a
                                  href={`mailto:${request.requester.email}`}
                                  className="text-blue-600 hover:underline"
                                >
                                  {request.requester.email}
                                </a>
                              </div>
                            )}
                            {request.requester.phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">Phone:</span>
                                <a
                                  href={`tel:${request.requester.phone}`}
                                  className="text-blue-600 hover:underline"
                                >
                                  {request.requester.phone}
                                </a>
                              </div>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 mt-2">
                            Please contact the requester to arrange pickup at: {request.pickupLocation}
                          </p>
                        </div>
                      )}

                      {match.status === "PENDING" && (
                        <div className="mt-3">
                          <Button
                            onClick={() => handleProposeMatch(match.requestId)}
                            disabled={loading}
                            size="sm"
                            className="w-full"
                          >
                            Propose Match with this Request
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
          <Button onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
