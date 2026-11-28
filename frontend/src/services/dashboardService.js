import api from "./api";

export const getDashboardSummary = async () => {
  const response = await api.get("/life/dashboard/summary/");
  return response.data;
};