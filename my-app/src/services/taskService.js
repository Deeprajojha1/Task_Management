import { apiClient } from "./apiClient";

export const taskService = {
  createTask: (payload) => apiClient.post("/tasks", payload),
  getAllTasks: (params) => apiClient.get("/tasks", params),
  getMyTasks: (params) => apiClient.get("/tasks/my", params),
  getTaskById: (taskId) => apiClient.get(`/tasks/${taskId}`),
  updateTask: (taskId, payload) => apiClient.put(`/tasks/${taskId}`, payload),
  updateTaskStatus: (taskId, status) => apiClient.patch(`/tasks/${taskId}/status`, { status }),
  deleteTask: (taskId) => apiClient.delete(`/tasks/${taskId}`),
};
