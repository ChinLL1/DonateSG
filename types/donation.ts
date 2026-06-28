export type DonationStatus = "OPEN" | "MATCHED" | "FULFILLED" | "CANCELLED";
export type MatchStatus = "PENDING" | "ACCEPTED" | "COMPLETED" | "REJECTED";

export interface Donation {
  id: string;
  name: string;
  description: string;
  status: DonationStatus;
  matchStatus?: MatchStatus | null;
  pickupLocation: string;
  createdAt: string;
  quantity: number;
  itemPicture?: string | null;
  category: string;
  donor: {
    id: string;
    name: string | null;
    email: string | null;
  };
}

export interface DonationWithDonor extends Donation {
  donor: {
    id: string;
    name: string | null;
    email: string | null;
    phone?: string | null;
  };
}
