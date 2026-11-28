import api from "./api";

export const getHabits = async () => {
  const response = await api.get("/life/habits/");
  return response.data;
};

export const createHabit = async (data) => {
  const response = await api.post("/life/habits/", data);
  return response.data;
};

export const updateHabit = async (id, data) => {
  const response = await api.patch(`/life/habits/${id}/`, data);
  return response.data;
};

export const deleteHabit = async (id) => {
  const response = await api.delete(`/life/habits/${id}/`);
  return response.data;
};

export const completeHabit = async (id) => {
  const response = await api.patch(`/life/habits/${id}/complete/`);
  return response.data;
};
