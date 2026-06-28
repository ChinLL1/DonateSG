"use client";

import { MapPin, CalendarDays, Box } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Offer } from "@/types/match";
import { getPlaceholderImage } from "@/lib/placeholders";

interface OfferCardProps {
  offer: Offer;
  formatDate: (date: string) => string;
  getStatusColor: (status: string) => string;
  getStatusLabel: (status: string) => string;
  children?: React.ReactNode; // For action buttons
  isMatchedDonation?: boolean; // To show "Match" instead of "Offer"
}

export default function OfferCard({
  offer,
  formatDate,
  getStatusColor,
  getStatusLabel,
  children,
  isMatchedDonation = false,
}: OfferCardProps) {
  const borderColor = 
    offer.status === "ACCEPTED" ? "border-green-300" : 
    offer.status === "REJECTED" ? "border-red-300" : 
    "border-blue-200";

  const itemName = offer.request?.name || offer.donation?.name || "Offer";
  const itemPicture = offer.request?.itemPicture || offer.donation?.itemPicture;
  const category = offer.request?.category || offer.donation?.category || "N/A";
  const pickupLocation = offer.request?.pickupLocation || offer.donation?.pickupLocation || "N/A";

  return (
    <Card className={`overflow-hidden hover:shadow-lg transition-shadow flex flex-col bg-blue-20 ${borderColor}`}>
      {/* Image */}
      <div className="relative bg-gray-100 overflow-hidden aspect-[4/3]">
        <img 
          src={itemPicture || getPlaceholderImage(category)} 
          alt={itemName} 
          className="w-full h-full object-cover" 
        />
        {/* Status Badge Overlay */}
        <div className="absolute top-2 right-2">
          <Badge className={getStatusColor(offer.status)}>
            Fullfilled
          </Badge>
        </div>
        {/* Offer/Match Label */}
        <div className="absolute top-2 left-2">
          <Badge variant="secondary" className={isMatchedDonation ? "bg-purple-500 text-white" : "bg-blue-500 text-white"}>
            {isMatchedDonation ? "Match" : "Offer"}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg line-clamp-2">{itemName}</CardTitle>
          <Badge variant="outline" className="shrink-0 text-xs">
            {category}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex flex-wrap gap-1.5 text-[12px] text-gray-600 mb-2">
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <MapPin size={12}/>
            <span className="line-clamp-1">{pickupLocation}</span>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <CalendarDays size={12}/>
            <span>{formatDate(offer.createdAt)}</span>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <Box size={10}/>
            <span>Qty: {offer.quantity}</span>
          </div>
        </div>
        {/* {!isMatchedDonation && (
          <p className="text-xs text-gray-600 mb-1">
            {offer.donor.name ? `From: ${offer.donor.name}` : `From: ${offer.donor.email || "Anonymous"}`}
          </p>
        )}
        {offer.message && (
          <p className="text-xs text-gray-600 italic line-clamp-2">"{offer.message}"</p>
        )} */}
      </CardContent>

      {/* Actions */}
      <CardFooter className="flex flex-col gap-2 pt-0 pb-2 px-4 mt-auto">
        {children}
      </CardFooter>
    </Card>
  );
}
