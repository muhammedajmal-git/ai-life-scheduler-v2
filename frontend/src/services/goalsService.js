import api from "./api";

export const getGoals = async (status = "all", search = "") => {
  const params = {};
  if (status && status !== "all") params.status = status;
  if (search) params.search = search;
  const response = await api.get("/life/goals/", { params });
  return response.data;
};

export const createGoal = async (data) => {
  const response = await api.post("/life/goals/", data);
  return response.data;
};

export const updateGoal = async (id, data) => {
  const response = await api.patch(`/life/goals/${id}/`, data);
  return response.data;
};

export const deleteGoal = async (id) => {
  const response = await api.delete(`/life/goals/${id}/`);
  return response.data;
};
