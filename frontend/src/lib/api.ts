import axios from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT on every request
api.interceptors.request.use((config) => {
  const token = Cookies.get("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),
  register: (data: { email: string; password: string; name: string; role: "parent" | "child" }) =>
    api.post("/auth/register", data),
  logout: () => {
    Cookies.remove("token");
    Cookies.remove("user");
  },
  me: () => api.get("/auth/me"),
};

// Children
export const childrenApi = {
  list: (parentId: string) => api.get(`/children?parentId=${parentId}`),
  get: (id: string) => api.get(`/children/${id}`),
  create: (data: object) => api.post("/children", data),
  update: (id: string, data: object) => api.patch(`/children/${id}`, data),
  delete: (id: string) => api.delete(`/children/${id}`),
};

// Lessons
export const lessonsApi = {
  list: (gradeLevel: string, subject?: string) =>
    api.get("/lessons", { params: { gradeLevel, subject } }),
  get: (id: string) => api.get(`/lessons/${id}`),
  daily: (childId: string) => api.get(`/lessons/daily/${childId}`),
};

// Sessions
export const sessionsApi = {
  create: (data: object) => api.post("/sessions", data),
  complete: (id: string, data: object) => api.patch(`/sessions/${id}/complete`, data),
  history: (childId: string) => api.get(`/sessions?childId=${childId}`),
};

// Progress
export const progressApi = {
  skills: (childId: string) => api.get(`/progress/skills/${childId}`),
  insights: (childId: string) => api.get(`/progress/insights/${childId}`),
  stats: (childId: string) => api.get(`/progress/stats/${childId}`),
};

// AI / Adaptive
export const adaptiveApi = {
  recommend: (childId: string) => api.get(`/adaptive/recommend/${childId}`),
  adjustDifficulty: (childId: string, activityId: string, score: number) =>
    api.post("/adaptive/adjust", { childId, activityId, score }),
};
