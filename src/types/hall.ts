export type MarriageHall = {
  id: number;
  name: string;
  place: string;
  city: string;
  image: string | null;
  rating: number | null;
  reviewCount: number | null;
  capacity: number | null;
  startingPrice: number | null;
  gallery?: string[];
  description?: string;
  amenities?: string[];
};

export type UserRole = "owner";

export type AuthUser = {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  ownerId?: number;
};

export type OwnerBooking = {
  id: number;
  customerName: string;
  eventDate: string;
  guests: number;
  status: "confirmed" | "pending";
  amount: number;
};

export type HallOwner = {
  id: number;
  name: string;
  phone: string;
  hallId: number;
};

export type HallAvailabilityStatus = "available" | "booked";

export type HallAvailability = {
  hallId: number;
  year: number;
  month: number;
  dates: Record<string, HallAvailabilityStatus>;
};

export type HallEnquiry = {
  id: number;
  hallId: number;
  hallName: string;
  name: string;
  email: string;
  mobile: string;
  date: string;
  status: "pending";
  createdAt: string;
};

export type HallAvailabilityUpdate = {
  hallId: number;
  date: string;
  status: HallAvailabilityStatus;
};

export type OwnerEntryStatus = "enquiry" | "prebooked" | "confirmed" | "cancelled";

export type HallOwnerEntry = {
  id: number;
  hallId: number;
  name: string;
  email: string;
  mobile: string;
  eventDate: string;
  eventType: string;
  guestCount: number;
  status: OwnerEntryStatus;
  totalAmount: number;
  advanceAmount: number;
  remainingAmount: number;
  notes: string;
  followUpDate: string | null;
  createdAt: string;
  updatedAt: string;
};

export type OwnerEntryInput = Omit<HallOwnerEntry, "id" | "hallId" | "remainingAmount" | "createdAt" | "updatedAt">;
