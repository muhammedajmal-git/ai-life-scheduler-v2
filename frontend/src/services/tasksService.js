import api from "./api";

export const getTasks = async (params = {}) => {
  const response = await api.get("/life/tasks/", { params });
  return response.data;
};

export const createTask = async (data) => {
  const response = await api.post("/life/tasks/", data);
  return response.data;
};

export const updateTask = async (id, data) => {
  const response = await api.patch(`/life/tasks/${id}/`, data);
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await api.delete(`/life/tasks/${id}/`);
  return response.data;
};

export const toggleTaskComplete = async (id) => {
  const response = await api.patch(`/life/tasks/${id}/complete/`);
  return response.data;
};
