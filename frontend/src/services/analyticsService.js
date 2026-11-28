import api from "./api";

export const getProductivityAnalytics = async () => {
  const response = await api.get("/life/analytics/productivity/");
  return response.data;
};

export const getFocusAnalytics = async () => {
  const response = await api.get("/life/analytics/focus/");
  return response.data;
};

export const getSleepAnalytics = async () => {
  const response = await api.get("/life/analytics/sleep/");
  return response.data;
};
