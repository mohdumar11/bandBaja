import type {
  HallAvailability,
  HallAvailabilityUpdate,
  HallEnquiry,
  MarriageHall,
  HallOwnerEntry,
  OwnerEntryInput,
} from "@/types/hall";

export type HallSearchParams = {
  query?: string;
  place?: string;
};

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api").replace(/\/$/, "");

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json() as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Keep the status-based fallback message.
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function createHallSlug(name: string): string {
  if (typeof name !== "string") return "hall";

  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function getHallById(id: number): Promise<MarriageHall | null> {
  try {
    return await apiFetch<MarriageHall>(`/halls/${id}`);
  } catch (error) {
    if (error instanceof Error && error.message.includes("404")) return null;
    throw error;
  }
}

export async function searchHalls({ query = "", place = "" }: HallSearchParams = {}): Promise<MarriageHall[]> {
  const params = new URLSearchParams();
  if (query) params.set("query", query);
  if (place) params.set("place", place);

  const suffix = params.toString() ? `?${params.toString()}` : "";
  return apiFetch<MarriageHall[]>(`/halls${suffix}`);
}

export async function getHallAvailability(hallId: number, year: number, month: number): Promise<HallAvailability> {
  return apiFetch<HallAvailability>(`/halls/${hallId}/availability?year=${year}&month=${month}`);
}

export async function updateHallAvailability(update: HallAvailabilityUpdate): Promise<HallAvailability> {
  await apiFetch<void>(`/halls/${update.hallId}/availability`, {
    method: "PUT",
    body: JSON.stringify({ date: update.date, status: update.status }),
  });

  const date = new Date(`${update.date}T00:00:00`);
  return getHallAvailability(update.hallId, date.getFullYear(), date.getMonth());
}

export async function createHallEnquiry(enquiry: Omit<HallEnquiry, "id" | "status" | "createdAt" | "hallName">): Promise<HallEnquiry> {
  return apiFetch<HallEnquiry>(`/halls/${enquiry.hallId}/enquiries`, {
    method: "POST",
    body: JSON.stringify({
      hallId: enquiry.hallId,
      name: enquiry.name,
      email: enquiry.email,
      mobile: enquiry.mobile,
      date: enquiry.date,
    }),
  });
}

export async function getOwnerEnquiries(hallId: number): Promise<HallEnquiry[]> {
  const enquiries = await apiFetch<Array<Omit<HallEnquiry, "date" | "hallName"> & { date: string }>>(`/owners/${hallId}/enquiries`);
  return enquiries.map((enquiry) => ({
    ...enquiry,
    hallName: "",
    date: enquiry.date.slice(0, 10),
  }));
}

export async function getOwnerEntries(hallId: number, status?: string): Promise<HallOwnerEntry[]> {
  const suffix = status ? `?status=${encodeURIComponent(status)}` : "";
  return apiFetch<HallOwnerEntry[]>(`/owners/${hallId}/entries${suffix}`);
}

export async function createOwnerEntry(hallId: number, entry: OwnerEntryInput): Promise<HallOwnerEntry> {
  return apiFetch<HallOwnerEntry>(`/owners/${hallId}/entries`, {
    method: "POST",
    body: JSON.stringify(entry),
  });
}

export async function updateOwnerEntry(hallId: number, entryId: number, entry: OwnerEntryInput): Promise<HallOwnerEntry> {
  return apiFetch<HallOwnerEntry>(`/owners/${hallId}/entries/${entryId}`, {
    method: "PUT",
    body: JSON.stringify(entry),
  });
}
