"use client";

import { MapPin, CalendarDays, Box } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Request, RequestPriority } from "@/types/request";
import { getPlaceholderImage } from "@/lib/placeholders";

interface MatchCardProps {
  request: Request;
  formatDate: (date: string) => string;
  getStatusColor: (status: string) => string;
  getStatusLabel: (status: string) => string;
  getPriorityColor: (priority: RequestPriority) => string;
  children?: React.ReactNode; // For action buttons
}

export default function MatchCard({
  request,
  formatDate,
  getStatusColor,
  getStatusLabel,
  getPriorityColor,
  children,
}: MatchCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow flex flex-col border-green-300">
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
        <div className="flex flex-wrap gap-1.5 text-[12px] text-gray-600 mb-2">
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
        {request.description && (
          <p className="text-xs text-gray-600 line-clamp-2 mt-1">{request.description}</p>
        )}
      </CardContent>

      {/* Actions */}
      <CardFooter className="flex flex-col gap-2 pt-0 pb-2 px-4 mt-auto">
        {children}
      </CardFooter>
    </Card>
  );
}
