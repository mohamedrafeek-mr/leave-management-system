import api from "./axios";

export const getEmployees = (params) => api.get("/employees", { params }).then((r) => r.data);

export const getEmployee = (id) => api.get(`/employees/${id}`).then((r) => r.data);

export const getMyProfile = () => api.get("/employees/me").then((r) => r.data);
