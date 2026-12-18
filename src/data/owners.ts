import type { HallOwner, OwnerBooking } from "@/types/hall";

export const hallOwners: HallOwner[] = [
  { id: 1, name: "Aarav Mehta", phone: "9876543210", hallId: 1 },
  { id: 2, name: "Diya Kapoor", phone: "9876501234", hallId: 2 },
];

export const ownerBookings: OwnerBooking[] = [
  { id: 101, customerName: "Rohan & Priya", eventDate: "2026-12-18", guests: 420, status: "confirmed", amount: 175000 },
  { id: 102, customerName: "Neha & Kabir", eventDate: "2026-12-25", guests: 300, status: "confirmed", amount: 160000 },
  { id: 103, customerName: "Isha & Arjun", eventDate: "2027-01-08", guests: 500, status: "pending", amount: 210000 },
];
