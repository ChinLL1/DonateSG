"use client";

interface DonorOfferStatusProps {
  status: string;
}

export default function DonorOfferStatus({ status }: DonorOfferStatusProps) {
  return (
    <div className="flex gap-2 w-full">
      {status === "PENDING" && (
        <div className="flex-1 text-center text-sm text-orange-600 py-2 font-medium">
          Waiting for requester response...
        </div>
      )}
      {status === "ACCEPTED" && (
        <div className="flex-1 text-center text-sm text-green-600 py-2 font-medium">
          ✓ Offer Accepted - Arrange pickup
        </div>
      )}
      {status === "REJECTED" && (
        <div className="flex-1 text-center text-sm text-red-600 py-2 font-medium">
          ✗ Offer Declined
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
