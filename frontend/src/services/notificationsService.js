import api from "./api";

export const getNotifications = async () => {
  const response = await api.get("/life/notifications/");
  return response.data;
};

export const markNotificationAsRead = async (id) => {
  const response = await api.patch(`/life/notifications/${id}/read/`);
  return response.data;
};

export const generateNotifications = async () => {
  const response = await api.post("/life/notifications/generate/");
  return response.data;
};
