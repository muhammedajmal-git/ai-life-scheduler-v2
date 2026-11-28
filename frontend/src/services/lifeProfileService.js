import api from "./api";

export const getLifeProfile = async () => {
  const response = await api.get("/life/profile/");
  return response.data;
};

export const getProfileCompletion = async () => {
  const response = await api.get("/life/profile/completion/");
  return response.data;
};

export const saveBasicInformation = async (data) => {
  const response = await api.put(
    "/life/profile/basic/",
    data
  );
  return response.data;
};

export const saveTimeWork = async (data) => {
  const response = await api.put(
    "/life/profile/time-work/",
    data
  );
  return response.data;
};

export const saveGoals = async (data) => {
  const response = await api.put(
    "/life/profile/goals/",
    data
  );
  return response.data;
};

export const saveHabits = async (data) => {
  const response = await api.put(
    "/life/profile/habits/",
    data
  );
  return response.data;
};

export const saveHealth = async (data) => {
  const response = await api.put(
    "/life/profile/health/",
    data
  );
  return response.data;
};

export const saveProductivity = async (data) => {
  const response = await api.put(
    "/life/profile/productivity/",
    data
  );
  return response.data;
};

export const saveWellness = async (data) => {
  const response = await api.put(
    "/life/profile/wellness/",
    data
  );
  return response.data;
};

export const savePreferences = async (data) => {
  const response = await api.put(
    "/life/profile/preferences/",
    data
  );
  return response.data;
};

export const saveAIPreferences = async (data) => {
  const response = await api.put(
    "/life/profile/ai-preferences/",
    data
  );
  return response.data;
};