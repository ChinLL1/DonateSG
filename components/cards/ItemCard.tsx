"use client";
import { Box, CalendarDays, MapPin } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ItemCardProps from "@/types/item";
import { getPlaceholderImage } from "@/lib/placeholders";


export default function ItemCard({
  id,
  name,
  description,
  category,
  status,
  priority,
  pickupLocation,
  quantity,
  itemPicture,
  createdAt,
  onAction,
  actionLabel,
  actionVariant = "default",
  secondaryAction,
  statusColorMap = {
    OPEN: "bg-green-100 text-green-800 hover:bg-green-200",
    MATCHED: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
    FULFILLED: "bg-blue-100 text-blue-800 hover:bg-blue-200",
    CANCELLED: "bg-gray-100 text-gray-800 hover:bg-gray-200",
  },
  priorityColorMap = {
    LOW: "bg-gray-100 text-gray-800",
    MEDIUM: "bg-blue-100 text-blue-800",
    HIGH: "bg-orange-100 text-orange-800",
    URGENT: "bg-red-100 text-red-800",
  },
}: ItemCardProps) {
  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow gap-3">
      {/* Image */}
      <div className="relative bg-gray-100 overflow-hidden aspect-[4/3]">
        <img
          src={itemPicture || getPlaceholderImage(category)}
          alt={name}
          className="w-full h-full object-cover"
        />
        {/* Badges Overlay */}
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {priority && (
            <Badge className={priorityColorMap[priority] || "bg-gray-100 text-gray-800"}>
              {priority}
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-lg line-clamp-2">{name}</CardTitle>
          <Badge variant="outline" className="shrink-0 text-xs">
            {category}
          </Badge>
        </div>
        {/* <CardDescription className="line-clamp-2">{description}</CardDescription> */}
      </CardHeader>

      <CardContent>
        <div className="flex flex-wrap gap-1.5 text-[10px] text-gray-600">
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <MapPin size={10}/>
            <span className="line-clamp-1">{pickupLocation}</span>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <CalendarDays size={10}/>
            <span>{formatDate(createdAt)}</span>
          </div>
          <div className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded">
            <Box size={10}/>
            <span>Qty: {quantity}</span>
          </div>
        </div>
      </CardContent>

      {/* Actions */}
      {(onAction || secondaryAction) && (
        <CardFooter className="flex gap-3  pt-0 pb-2 px-4 mt-auto">
          {onAction && actionLabel && (
            <Button
              onClick={() => onAction(id)}
              variant={actionVariant}
              className="flex-1"
              size="sm"
            >
              {actionLabel}
            </Button>
          )}
          {secondaryAction && (
            <Button
              onClick={() => secondaryAction.onClick(id)}
              variant={secondaryAction.variant || "outline"}
              className="flex-1"
              size="sm"
            >
              {secondaryAction.label}
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
