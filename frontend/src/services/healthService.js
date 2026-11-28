import api from "./api";

// Water
export const getTodayWater = async () => {
  const response = await api.get("/life/water/today/");
  return response.data;
};

export const addWaterGlass = async (amount = 1) => {
  const response = await api.post("/life/water/today/", { amount });
  return response.data;
};

export const removeWaterGlass = async () => {
  const response = await api.delete("/life/water/today/");
  return response.data;
};

export const getWaterLogs = async () => {
  const response = await api.get("/life/water/");
  return response.data;
};

// Sleep
export const getTodaySleep = async () => {
  const response = await api.get("/life/sleep/today/");
  return response.data;
};

export const getSleepLogs = async () => {
  const response = await api.get("/life/sleep/");
  return response.data;
};

export const createSleepLog = async (data) => {
  const response = await api.post("/life/sleep/", data);
  return response.data;
};

export const deleteSleepLog = async (id) => {
  const response = await api.delete(`/life/sleep/${id}/`);
  return response.data;
};

// Exercise
export const getExerciseLogs = async () => {
  const response = await api.get("/life/exercise/");
  return response.data;
};

export const createExerciseLog = async (data) => {
  const response = await api.post("/life/exercise/", data);
  return response.data;
};

export const deleteExerciseLog = async (id) => {
  const response = await api.delete(`/life/exercise/${id}/`);
  return response.data;
};

// Meditation
export const getMeditationLogs = async () => {
  const response = await api.get("/life/meditation/");
  return response.data;
};

export const createMeditationLog = async (data) => {
  const response = await api.post("/life/meditation/", data);
  return response.data;
};

export const deleteMeditationLog = async (id) => {
  const response = await api.delete(`/life/meditation/${id}/`);
  return response.data;
};
