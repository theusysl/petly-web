import { apiRequest } from "@/lib/api";

export type AdoptionRequest = {
  id: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  petId: number;
  pet?: { id: number; name: string; species: string; photoUrl?: string | null; status: string };
};

export const adoptionService = {
  mine: (token: string) => apiRequest<AdoptionRequest[]>("/adoptions/mine", { token }),
  create: (petId: number, token: string) => apiRequest<AdoptionRequest>("/adoptions", { method: "POST", body: { petId }, token }),
  remove: (id: number, token: string) => apiRequest<{ message: string }>(`/adoptions/${id}`, { method: "DELETE", token }),
};
