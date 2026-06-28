"use client";

import { useState } from "react";
import { MapPin, CalendarDays, Box, Building2 } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Donation } from "@/types/donation";
import { getPlaceholderImage } from "@/lib/placeholders";
import NearestDonationCentresDialog from "@/components/NearestDonationCentresDialog";

interface DonationCardProps {
  donation: Donation;
  hasNotification?: boolean;
  onViewMatches?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  formatDate: (date: string) => string;
  getStatusColor: (status: string) => string;
  getStatusLabel: (status: string) => string;
}

export default function DonationCard({
  donation,
  hasNotification = false,
  onViewMatches,
  onEdit,
  onDelete,
  formatDate,
  getStatusColor,
  getStatusLabel,
}: DonationCardProps) {
  const [showCentresDialog, setShowCentresDialog] = useState(false);
  
  console.log(donation.itemPicture);
  return (
    <>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
      {/* Image */}
      <div className="relative bg-gray-100 overflow-hidden aspect-[4/3]">
        <img 
          src={donation.itemPicture || getPlaceholderImage(donation.category)} 
          alt={donation.name} 
          className="w-full h-full object-cover" 
        />
        {/* Status Badge Overlay */}
        <div className="absolute top-2 right-2">
          <Badge className={getStatusColor(donation.status)}>
            {getStatusLabel(donation.status)}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg line-clamp-2">{donation.name}</CardTitle>
          <Badge variant="outline" className="shrink-0 text-xs">
            {donation.category}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex flex-wrap gap-1.5 text-[12px] text-gray-600">
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <MapPin size={12}/>
            <span className="line-clamp-1">{donation.pickupLocation}</span>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <CalendarDays size={12}/>
            <span>{formatDate(donation.createdAt)}</span>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <Box size={10}/>
            <span>Qty: {donation.quantity}</span>
          </div>
        </div>
      </CardContent>

      {/* Actions */}
      <CardFooter className="flex flex-col gap-2 pt-0 pb-2 px-4 mt-auto">
        {donation.status === "OPEN" && (
          <>
            <div className="flex gap-2 w-full">
              {onViewMatches && (
                <Button
                  className="flex-1 relative"
                  onClick={onViewMatches}
                  size="sm"
                  variant="default"
                >
                  View Matches
                  {hasNotification && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>
                  )}
                </Button>
              )}
              {onEdit && (
                <Button
                  className="flex-1 border-amber-500 text-amber-600 hover:bg-amber-50 hover:text-amber-700"
                  variant="outline"
                  onClick={onEdit}
                  size="sm"
                >
                  Edit
                </Button>
              )}
            </div>
            <div className="flex gap-2 w-full">
              <Button
                className="flex-1 border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700"
                variant="outline"
                onClick={() => setShowCentresDialog(true)}
                size="sm"
              >
                Donate to Centre
              </Button>
              {onDelete && (
                <Button
                  className="flex-1 border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700"
                  variant="outline"
                  onClick={onDelete}
                  size="sm"
                >
                  Delete
                </Button>
              )}
            </div>
          </>
        )}
        
        {donation.status === "MATCHED" && (
          <div className="flex gap-2 w-full">
            <div className="flex-1 text-center text-sm text-gray-600 py-2">
              Matched - Read Only
            </div>
          </div>
        )}
        
        {(donation.status === "CANCELLED") && (
          <div className="flex gap-2 w-full">
            {onDelete && (
              <Button
                className="flex-1 border-red-500 text-red-600 hover:bg-red-50 hover:text-red-700"
                variant="outline"
                onClick={onDelete}
                size="sm"
              >
                Delete
              </Button>
            )}
          </div>
        )}
      </CardFooter>
    </Card>

    <NearestDonationCentresDialog
      open={showCentresDialog}
      onClose={() => setShowCentresDialog(false)}
      category={donation.category}
      donationName={donation.name}
    />
    </>
  );
}
