import api from "./api";

export const getCalendarTasks = async (params = {}) => {
  const response = await api.get("/life/calendar/", { params });
  return response.data;
};
