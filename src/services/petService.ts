import { apiRequest } from "@/lib/api";

export type ApiPet = { id: number; name: string; species: string; breed?: string | null; age?: number | null; description?: string | null; photoUrl?: string | null; photoUrls?: string[]; latitude?: number | null; longitude?: number | null; state?: string | null; city?: string | null; neighborhood?: string | null; status: string; ownerId: number };
export type CreatePetPayload = { name: string; species: string; breed?: string; age?: number; description?: string; status: "AVAILABLE" | "LOST" | "FOUND"; photoUrl?: string; photoUrls?: string[]; state?: string; city?: string; neighborhood?: string };

export const petService = {
  list: (signal?: AbortSignal) => apiRequest<ApiPet[]>("/pets", { signal }),
  getById: (id: string, signal?: AbortSignal) => apiRequest<ApiPet>(`/pets/${id}`, { signal }),
  create: (payload: CreatePetPayload, token: string) => apiRequest<ApiPet>("/pets", { method: "POST", body: payload, token }),
  update: (id: string, payload: CreatePetPayload, token: string) => apiRequest<ApiPet>(`/pets/${id}`, { method: "PUT", body: payload, token }),
  remove: (id: string, token: string) => apiRequest<{ message: string }>(`/pets/${id}`, { method: "DELETE", token }),
  whatsapp: (id: string, token: string) => apiRequest<{ url: string }>(`/pets/${id}/whatsapp`, { token }),
};
