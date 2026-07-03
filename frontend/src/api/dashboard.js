import api from "./axios";

export const getEmployeeDashboard = () => api.get("/dashboard/employee").then((r) => r.data);

export const getManagerDashboard = () => api.get("/dashboard/manager").then((r) => r.data);
