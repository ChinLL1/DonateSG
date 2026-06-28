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
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Mail, Phone, Package, User } from "lucide-react";
import { request } from "http";
import { getPlaceholderImage } from "@/lib/placeholders";

interface Donation {
  id: string;
  name: string;
  description: string;
  quantity: number;
  pickupLocation: string;
  itemPicture?: string | null;
  category: string;
  similarityScore?: number; // Add similarity score
  donor: {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
  };
}

interface Offer {
  id: string;
  message: string;
  quantity: number;
  createdAt: string;
  donor: {
    id: string;
    name: string | null;
    email: string | null;
    phone: string | null;
  };
}

type MatchItem = 
  | { type: 'donation'; data: Donation }
  | { type: 'offer'; data: Offer };

interface MatchDialogProps {
  requestId: string;
  requestName: string;
  requestQuantity: number;
  open: boolean;
  onClose: () => void;
  onMatchCreated?: () => void;
}

export default function MatchDialog({
  requestId,
  requestName,
  requestQuantity,
  open,
  onClose,
  onMatchCreated,
}: MatchDialogProps) {
  const [matchItems, setMatchItems] = useState<MatchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [matchedItems, setMatchedItems] = useState<Set<string>>(new Set());
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (open) {
      fetchMatches();
    }
  }, [open, requestId]);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/requests/${requestId}/matches`);
      if (res.ok) {
        const data = await res.json();
        const items: MatchItem[] = [
          ...(data.donations || []).map((d: Donation) => ({ type: 'donation' as const, data: d })),
          ...(data.offers || []).map((o: Offer) => ({ type: 'offer' as const, data: o })),
        ];
        setMatchItems(items);
      }
    } catch (e) {
      console.error("Failed to fetch matches", e);
      toast.error("Failed to load matches");
    } finally {
      setLoading(false);
    }
  };

  const getItemId = (item: MatchItem) => item.data.id;

  const getItemQuantity = (item: MatchItem) => item.data.quantity;

  const toggleSelection = (itemId: string) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(itemId)) {
        newSet.delete(itemId);
      } else {
        newSet.add(itemId);
      }
      return newSet;
    });
  };

  const handleConfirmAll = async () => {
    if (selectedItems.size === 0) {
      toast.error("Please select at least one offer");
      return;
    }
    const selectedQuantity = Array.from(selectedItems).reduce((sum, itemId) => {
      const item = matchItems.find(i => getItemId(i) === itemId);
      return sum + (item ? getItemQuantity(item) : 0);
    }, 0);

    if(selectedQuantity > requestQuantity) {
      toast.error(`You can only select up to ${requestQuantity} item(s)`);
      return;
    }

    setConfirming(true);
    try {
      // Match all selected items
      const selectedItemsList = matchItems.filter(item => 
        selectedItems.has(getItemId(item))
      );

      // Get unselected items to reject
      const unselectedItemsList = matchItems.filter(item => 
        !selectedItems.has(getItemId(item))
      );

      // Accept selected items
      for (const item of selectedItemsList) {
        if (item.type === 'donation') {
          // For donations, use /api/matches endpoint
          const quantity = getItemQuantity(item);
          const res = await fetch("/api/matches", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              requestId,
              donationId: item.data.id,
              quantity,
            }),
          });

          if (!res.ok) {
            throw new Error("Failed to match donation");
          }
        } else {
          // For offers, use /api/offers/[id] endpoint
          const res = await fetch(`/api/offers/${item.data.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "accept" }),
          });

          if (!res.ok) {
            throw new Error("Failed to accept offer");
          }
        }
      }

      // Reject unselected items
      for (const item of unselectedItemsList) {
        if (item.type === 'donation') {
          // For donations, use /api/matches/reject endpoint
          const res = await fetch("/api/matches/reject", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              requestId,
              donationId: item.data.id,
            }),
          });

          if (!res.ok) {
            console.error("Failed to reject donation");
          }
        } else {
          // For offers, use /api/offers/[id] endpoint
          const res = await fetch(`/api/offers/${item.data.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "reject" }),
          });

          if (!res.ok) {
            console.error("Failed to reject offer");
          }
        }
      }

      toast.success("Matches created!", {
        description: `Successfully matched ${selectedItems.size} item(s).`,
      });

      // Mark items as matched and clear selection
      setMatchedItems(prev => new Set([...prev, ...selectedItems]));
      setSelectedItems(new Set());
      
      // Trigger notification refresh
      window.dispatchEvent(new CustomEvent('refreshNotifications'));
      
      // Refresh matches
      await fetchMatches();
      onMatchCreated?.();
      
      // Close the dialog
      onClose();
    } catch (e) {
      console.error("Failed to confirm matches", e);
      toast.error("Failed to create matches", {
        description: e instanceof Error ? e.message : "Please try again",
      });
    } finally {
      setConfirming(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Matched Donations & Offers for "{requestName}"</DialogTitle>
          <DialogDescription>
            Select the donations and offers you want to accept, then click "Confirm Selection" at the bottom.
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading matches...</div>
        ) : matchItems.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No matches found yet.</div>
        ) : (
          <div className="space-y-4">
            {matchItems.map((item) => {
              const itemId = getItemId(item);
              const isMatched = matchedItems.has(itemId);
              const isSelected = selectedItems.has(itemId);
              const isDonation = item.type === 'donation';

              return (
                <div
                  key={itemId}
                  className={`border rounded-xl p-4 cursor-pointer transition-all ${
                    isMatched 
                      ? "border-green-500 bg-green-50" 
                      : isSelected
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => !isMatched && toggleSelection(itemId)}
                >
                  <div className="flex gap-4">
                    {isDonation && (
                      <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100 shrink-0">
                        <img
                          src={item.data.itemPicture || getPlaceholderImage(item.data.category)}
                          alt={item.data.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          {isDonation ? (
                            <>
                              <h4 className="font-semibold text-lg">{item.data.name}</h4>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {item.data.category}
                                </Badge>
                                {item.data.similarityScore !== undefined && (
                                  <Badge variant="outline" className="text-xs bg-green-50 border-green-300 text-green-700">
                                    Match: {(item.data.similarityScore * 100).toFixed(0)}%
                                  </Badge>
                                )}
                              </div>
                            </>
                          ) : (
                            <>
                              <h4 className="font-semibold text-lg">Offer from Donor</h4>
                              <Badge className="text-xs bg-purple-500">Direct Offer</Badge>
                            </>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">
                          <Package className="inline w-4 h-4 mr-1" />
                          Available: {item.data.quantity}
                        </div>
                      </div>

                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                        {isDonation ? item.data.description : item.data.message}
                      </p>

                      <div className="flex items-center justify-between gap-4">
                        {!isMatched && (
                          <div className="text-sm">
                            {isSelected ? (
                              <span className="text-blue-600 font-medium">✓ Selected</span>
                            ) : (
                              <span className="text-gray-500">Click to select</span>
                            )}
                          </div>
                        )}
                      </div>

                      {isMatched && (
                        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                          <h5 className="font-semibold text-sm mb-2 flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Donor Contact Information
                          </h5>
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center gap-2">
                              <User className="w-4 h-4 text-gray-500" />
                              <span className="font-medium">Name:</span>
                              <span>{item.data.donor.name || "Not provided"}</span>
                            </div>
                            {item.data.donor.email && (
                              <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">Email:</span>
                                <a
                                  href={`mailto:${item.data.donor.email}`}
                                  className="text-blue-600 hover:underline"
                                >
                                  {item.data.donor.email}
                                </a>
                              </div>
                            )}
                            {item.data.donor.phone && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">Phone:</span>
                                <a
                                  href={`tel:${item.data.donor.phone}`}
                                  className="text-blue-600 hover:underline"
                                >
                                  {item.data.donor.phone}
                                </a>
                              </div>
                            )}
                          </div>
                          {isDonation && (
                            <p className="text-xs text-gray-600 mt-2">
                              Please contact the donor to arrange pickup at: {item.data.pickupLocation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex justify-between items-center pt-4 border-t">
          <div className="text-sm text-gray-600">
            {selectedItems.size > 0 && `${selectedItems.size} item(s) selected`}
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
            {selectedItems.size > 0 && (
              <Button 
                onClick={handleConfirmAll}
                disabled={confirming}
              >
                {confirming ? "Confirming..." : "Confirm Selection"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
