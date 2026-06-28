"use client";

import { Button } from "@/components/ui/button";

interface OfferActionButtonsProps {
  offerId: string;
  status: string;
  onAccept: (offerId: string) => void | Promise<void>;
  onReject: (offerId: string) => void | Promise<void>;
}

export default function OfferActionButtons({
  offerId,
  status,
  onAccept,
  onReject,
}: OfferActionButtonsProps) {
  return (
    <div className="flex gap-2 w-full">
      {status === "PENDING" && (
        <>
          <Button
            onClick={() => onAccept(offerId)}
            size="sm"
            variant="outline"
            className="flex-1 border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700"
          >
            Accept
          </Button>
          <Button
            onClick={() => onReject(offerId)}
            size="sm"
            variant="outline"
            className="flex-1 border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            Reject
          </Button>
        </>
      )}
      {status === "ACCEPTED" && (
        <div className="flex-1 text-center text-sm text-green-600 py-2 font-medium">
          ✓ Offer Accepted - Handled via Match
        </div>
      )}
      {status === "REJECTED" && (
        <div className="flex-1 text-center text-sm text-red-600 py-2 font-medium">
          ✗ Offer Rejected
        </div>
      )}
      {status === "COMPLETED" && (
        <div className="flex-1 text-center text-sm text-blue-600 py-2 font-medium">
          ✓ Completed
        </div>
      )}
    </div>
  );
}
