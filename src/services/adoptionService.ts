import { apiRequest } from "@/lib/api";

export const adoptionService = {
  create: (petId: number, token: string) => apiRequest("/adoptions", { method: "POST", body: { petId }, token }),
};
