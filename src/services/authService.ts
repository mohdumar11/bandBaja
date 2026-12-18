import type { AuthUser } from "@/types/hall";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080/api").replace(/\/$/, "");

async function apiFetch<T>(path: string, body: object): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Unable to reach the backend server. Please make sure it is running.");
    }
    throw error;
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => null) as { error?: string } | null;
    throw new Error(errorBody?.error ?? `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function loginOwner(phone: string): Promise<AuthUser> {
  return apiFetch<AuthUser>("/auth/login", { phone });
}

export function saveAuthSession(user: AuthUser): void {
  localStorage.setItem("bandbaja-auth", JSON.stringify(user));
}

export function getAuthSession(): AuthUser | null {
  if (typeof window === "undefined") return null;

  const stored = localStorage.getItem("bandbaja-auth");
  return stored ? (JSON.parse(stored) as AuthUser) : null;
}

export function clearAuthSession(): void {
  localStorage.removeItem("bandbaja-auth");
}
