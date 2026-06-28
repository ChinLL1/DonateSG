"use client";

import { Button } from "@/components/ui/button";

interface MatchActionButtonsProps {
  matchId: string;
  requestId?: string;
  status: string;
  onViewDonations?: (requestId: string) => void;
  onMarkComplete?: (matchId: string) => void | Promise<void>;
}

export default function MatchActionButtons({
  matchId,
  requestId,
  status,
  onViewDonations,
  onMarkComplete,
}: MatchActionButtonsProps) {
  return (
    <div className="flex gap-2 w-full">
      {status === "PENDING" && (
        <div className="flex-1 text-center text-sm text-orange-600 py-2 font-medium">
          Pending Your Response
        </div>
      )}
      {(status === "ACCEPTED" || status === "COMPLETED") && requestId && onViewDonations && (
        <Button
          onClick={() => onViewDonations(requestId)}
          size="sm"
          className="flex-1"
          variant="default"
        >
          View All Donations
        </Button>
      )}
      {status === "REJECTED" && (
        <div className="flex-1 text-center text-sm text-red-600 py-2 font-medium">
          ✗ Match Declined
        </div>
      )}
    </div>
  );
}
