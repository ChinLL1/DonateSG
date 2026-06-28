type ItemCardProps = {
  id: string;
  name: string;
  description: string;
  category: string;
  status: string;
  priority?: string;
  pickupLocation: string;
  quantity: number;
  itemPicture?: string | null;
  createdAt: string;
  onAction?: (id: string) => void;
  actionLabel?: string;
  actionVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  secondaryAction?: {
    label: string;
    onClick: (id: string) => void;
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  };
  statusColorMap?: Record<string, string>;
  priorityColorMap?: Record<string, string>;
}

export default ItemCardProps;