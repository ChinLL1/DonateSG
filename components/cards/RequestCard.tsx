"use client";

import { MapPin, CalendarDays, Box } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Request, RequestPriority } from "@/types/request";
import { getPlaceholderImage } from "@/lib/placeholders";

interface RequestCardProps {
  request: Request;
  hasNotification?: boolean;
  onViewOffers?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  formatDate: (date: string) => string;
  getStatusColor: (status: string) => string;
  getStatusLabel: (status: string) => string;
  getPriorityColor: (priority: RequestPriority) => string;
}

export default function RequestCard({
  request,
  hasNotification = false,
  onViewOffers,
  onEdit,
  onDelete,
  formatDate,
  getStatusColor,
  getStatusLabel,
  getPriorityColor,
}: RequestCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col">
      {/* Image */}
      <div className="relative bg-gray-100 overflow-hidden aspect-[4/3]">
        <img 
          src={request.itemPicture || getPlaceholderImage(request.category)} 
          alt={request.name} 
          className="w-full h-full object-cover" 
        />
        {/* Status Badge Overlay */}
        <div className="absolute top-2 right-2">
          <Badge className={getStatusColor(request.status)}>
            {getStatusLabel(request.status)}
          </Badge>
        </div>
        {/* Priority Badge */}
        <div className="absolute top-2 left-2">
          <Badge className={getPriorityColor(request.priority)}>
            {request.priority}
          </Badge>
        </div>
        {/* Notification Badge */}
        {hasNotification && (
          <div className="absolute bottom-2 right-2">
            <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 animate-pulse">
              <span className="w-2 h-2 bg-white rounded-full"></span>
              New Offers!
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg line-clamp-2">{request.name}</CardTitle>
          <Badge variant="outline" className="shrink-0 text-xs">
            {request.category}
          </Badge>
        </div>
      </CardHeader>

      <CardContent>
        <div className="flex flex-wrap gap-1.5 text-[12px] text-gray-600">
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <MapPin size={12}/>
            <span className="line-clamp-1">{request.pickupLocation}</span>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <CalendarDays size={12}/>
            <span>{formatDate(request.createdAt)}</span>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <Box size={10}/>
            <span>Qty: {request.quantity}</span>
          </div>
        </div>
      </CardContent>

      {/* Actions */}
      <CardFooter className="flex flex-col gap-2 pt-0 pb-2 px-4 mt-auto">
        {request.status === "OPEN" && (
          <>
            <div className="flex gap-2 w-full">
              {onViewOffers && (
                <Button
                  className="flex-1 relative"
                  onClick={onViewOffers}
                  size="sm"
                  variant="default"
                >
                  View Offers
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
        
        
        {(request.status === "FULFILLED" || request.status === "CANCELLED") && (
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
  );
}
