import api from "./axios";

export const applyLeave = (payload) => api.post("/leaves", payload).then((r) => r.data);

export const getLeaves = (params) => api.get("/leaves", { params }).then((r) => r.data);

export const getPendingLeaves = (params) =>
  api.get("/leaves/pending", { params }).then((r) => r.data);

export const getLeave = (id) => api.get(`/leaves/${id}`).then((r) => r.data);

export const updateLeave = (id, payload) =>
  api.put(`/leaves/${id}`, payload).then((r) => r.data);

export const cancelLeave = (id) => api.delete(`/leaves/${id}`).then((r) => r.data);

export const approveLeave = (id, manager_comments) =>
  api.put(`/leaves/${id}/approve`, { manager_comments }).then((r) => r.data);

export const rejectLeave = (id, manager_comments) =>
  api.put(`/leaves/${id}/reject`, { manager_comments }).then((r) => r.data);
