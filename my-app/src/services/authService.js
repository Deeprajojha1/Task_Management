import { apiClient } from "./apiClient";

export const authService = {
  login: (payload) => apiClient.post("/auth/login", payload),
  register: (payload) => apiClient.post("/auth/register", payload),
  logout: () => apiClient.post("/auth/logout"),
  getProfile: () => apiClient.get("/auth/me"),
  getUsers: (params) => apiClient.get("/auth/users", params),
};
