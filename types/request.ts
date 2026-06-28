export type RequestStatus = "OPEN" | "MATCHED" | "FULFILLED" | "CANCELLED";
export type RequestPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type MatchStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED";

export interface Request {
  id: string;
  name: string;
  description: string;
  status: RequestStatus;
  matchStatus?: MatchStatus | null;
  priority: RequestPriority;
  pickupLocation: string;
  createdAt: string;
  quantity: number;
  itemPicture?: string | null;
  category: string;
  requester: {
    id: string;
    name: string | null;
    email: string | null;
  };
}
