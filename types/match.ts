export type MatchStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED";

export interface Match {
  id: string;
  donationId?: string | null;
  requestId?: string;
  offerId?: string | null;
  quantityMatched: number;
  status: MatchStatus;
  createdAt: string;
  donation?: {
    name: string;
    pickupLocation: string;
    category: string;
    itemPicture?: string | null;
    donor: {
      name: string | null;
      email: string | null;
    };
  };
  request?: {
    id: string;
    name: string;
    description?: string;
    pickupLocation: string;
    category: string;
    itemPicture?: string | null;
    quantity: number;
  };
  offer?: {
    message: string;
    donor: {
      name: string | null;
      email: string | null;
    };
  };
}

export interface Offer {
  id: string;
  requestId: string;
  donationId?: string | null;
  message: string;
  quantity: number;
  status: MatchStatus;
  createdAt: string;
  donor: {
    name: string | null;
    email: string | null;
  };
  donation?: {
    name: string;
    pickupLocation: string;
    category: string;
    itemPicture?: string | null;
  };
  request?: {
    name: string;
    pickupLocation: string;
    category: string;
    itemPicture?: string | null;
  };
}
