import { apiRequest } from "@/lib/api";

export type AuthResponse = { id: number; name: string; email: string; phone?: string | null; role: string; token: string };

export const authService = {
  login: (email: string, password: string) => apiRequest<AuthResponse>("/users/login", { method: "POST", body: { email, password } }),
  register: (name: string, email: string, password: string, phone: string) => apiRequest<AuthResponse>("/users/register", { method: "POST", body: { name, email, password, phone } }),
  update: (id: number, payload: { name: string; email: string; phone: string }, token: string) => apiRequest<AuthResponse>(`/users/${id}`, { method: "PUT", body: payload, token }),
  remove: (id: number, token: string) => apiRequest<{ message: string }>(`/users/${id}`, { method: "DELETE", token }),
};
