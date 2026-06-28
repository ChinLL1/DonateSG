"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import ItemCard from "@/components/cards/ItemCard";

interface Request {
  id: string;
  name: string;
  description: string;
  status: "OPEN" | "MATCHED" | "FULFILLED" | "CANCELLED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  pickupLocation: string;
  createdAt: string;
  quantity: number;
  itemPicture?: string | null;
  category: string;
  requester: {
    id: string;
    name: string | null;
    email: string | null;
  };
}

export default function RequestList() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<Request | null>(null);
  const [offerMode, setOfferMode] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await fetch("/api/requests");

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

  // Filter requests
  const filteredRequests = requests
    .filter((req) => req.status === "OPEN") // Only show OPEN requests
    .filter((req) =>
      req.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((req) => (categoryFilter ? req.category === categoryFilter : true))
    .filter((req) => (priorityFilter ? req.priority === priorityFilter : true));

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading request list...</p>
      </div>
    );
  }

  return (
    <div className="p-8 bg-white rounded-3xl shadow-lg border border-gray-100 space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-2xl font-bold text-gray-900">Available Requests</h3>
        <div className="text-sm text-gray-600">
          {filteredRequests.length} request{filteredRequests.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Search + Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Input
          type="text"
          placeholder="Search requests..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="md:col-span-2"
        />

        <Select
          value={categoryFilter || undefined}
          onValueChange={(v) => setCategoryFilter(v === "ALL" ? "" : v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All Categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Categories</SelectItem>
            <SelectItem value="CLOTHING">Clothing</SelectItem>
            <SelectItem value="FOOD">Food</SelectItem>
            <SelectItem value="ELECTRONICS">Electronics</SelectItem>
            <SelectItem value="FURNITURE">Furniture</SelectItem>
            <SelectItem value="BOOKS">Books</SelectItem>
            <SelectItem value="TOYS">Toys</SelectItem>
            <SelectItem value="HOUSEHOLD">Household</SelectItem>
            <SelectItem value="OTHER">Other</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={priorityFilter || undefined}
          onValueChange={(v) => setPriorityFilter(v === "ALL" ? "" : v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="All Priorities" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Priorities</SelectItem>
            <SelectItem value="LOW">Low</SelectItem>
            <SelectItem value="MEDIUM">Medium</SelectItem>
            <SelectItem value="HIGH">High</SelectItem>
            <SelectItem value="URGENT">Urgent</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Request Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 min-h-2xl sm:w-3xl  content-start">
        {filteredRequests.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            <p>No requests found matching your filters.</p>
          </div>
        ) : (
          filteredRequests.map((request) => (
            <ItemCard
              key={request.id}
              id={request.id}
              name={request.name}
              description={request.description}
              category={request.category}
              status={request.status}
              priority={request.priority}
              pickupLocation={request.pickupLocation}
              quantity={request.quantity}
              itemPicture={request.itemPicture}
              createdAt={request.createdAt}
              actionLabel="View details"
              actionVariant="default"
              onAction={() => {
                setSelected(request);
                setOfferMode(false);
              }}
              secondaryAction={{
                label: "Offer Help",
                onClick: () => {
                  setSelected(request);
                  setOfferMode(true);
                },
                variant: "outline",
              }}
            />
          ))
        )}
      </div>

      {/* Details / Offer Help Dialog */}
      <Dialog
        open={!!selected}
        onOpenChange={(open: boolean) => {
          if (!open) {
            setSelected(null);
            setOfferMode(false);
          }
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{selected?.name}</DialogTitle>
            <DialogDescription>
              {offerMode
                ? "Send an offer to help the requester."
                : "View request details."}
            </DialogDescription>
          </DialogHeader>

          {selected && !offerMode && (
            <div className="space-y-4">
              <div className="text-sm text-gray-700 space-y-2 border-1 rounded-md p-5">
                <p className="whitespace-pre-wrap">{selected.description}</p>
              </div>
            </div>
          )}

          {selected && offerMode && (
            <form
              className="space-y-4"
              onSubmit={async (e) => {
                e.preventDefault();
                
                const formData = new FormData(e.currentTarget);
                const message = formData.get("message") as string;
                const quantity = parseInt(formData.get("quantity") as string);

                if (!message || !quantity) {
                  toast.error("Please fill in all fields");
                  return;
                }

                if (quantity <= 0 || quantity > selected.quantity) {
                  toast.error(`Quantity must be between 1 and ${selected.quantity}`);
                  return;
                }
                
                try {
                  const response = await fetch("/api/notifications/offer-help", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      requestId: selected.id,
                      message,
                      quantity,
                    }),
                  });

                  if (!response.ok) {
                    const error = await response.json();
                    throw new Error(error.error || "Failed to send offer");
                  }

                  toast.success("Offer sent!", {
                    description: `Your offer of ${quantity} item(s) has been sent to the requester.`,
                  });
                  setSelected(null);
                  setOfferMode(false);
                } catch (error) {
                  console.error("Error sending offer:", error);
                  toast.error("Failed to send offer", {
                    description: error instanceof Error ? error.message : "Please try again later.",
                  });
                }
              }}
            >
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  Quantity to offer (max: {selected.quantity})
                </label>
                <Input 
                  type="number" 
                  name="quantity"
                  placeholder="Enter quantity" 
                  min={1}
                  max={selected.quantity}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  Message to requester
                </label>
                <Textarea 
                  name="message"
                  placeholder="Let them know how you can help..." 
                  rows={4} 
                  required
                />
              </div>
              <DialogFooter>
                <Button variant="secondary" onClick={() => setSelected(null)}>
                   Close
                </Button>
                <Button type="submit">Send Offer</Button>
              </DialogFooter>
            </form>
          )}

          {!offerMode && (
            <DialogFooter>
              <Button variant="secondary" onClick={() => setSelected(null)}>
                Close
              </Button>
              {/* <Button onClick={() => setOfferMode(true)}>Offer Help</Button> */}
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
