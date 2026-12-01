import { apiRequest } from "@/lib/api";

export type PetContactNotification = {
  id: number;
  message: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string | null;
  createdAt: string;
  pet: { id: number; name: string; photoUrl?: string | null };
};

export const notificationService = {
  contact: (petId: number, token: string) => apiRequest<PetContactNotification>("/notifications/contact", { method: "POST", body: { petId }, token }),
  mine: (token: string) => apiRequest<PetContactNotification[]>("/notifications/mine", { token }),
  sent: (token: string) => apiRequest<PetContactNotification[]>("/notifications/sent", { token }),
};
