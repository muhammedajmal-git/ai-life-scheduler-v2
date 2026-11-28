import api from "./api";

export const getAIProfileCompletion = async () => {
  const response = await api.get("/life/profile/completion/");
  return response.data;
};

export const sendAIMessage = async (message) => {
  const response = await api.post("/life/ai/chat/", {
    message,
  });
  return response.data;
};

export const getAIChatHistory = async () => {
  const response = await api.get("/life/ai/chat/history/");
  return response.data;
};

export const clearAIChatHistory = async () => {
  const response = await api.delete("/life/ai/chat/history/");
  return response.data;
};

export const generateAILifePlan = async () => {
  const response = await api.post("/life/ai/generate-plan/");
  return response.data;
};

export const approveAILifePlan = async (planData) => {
  const response = await api.post("/life/ai/approve-plan/", planData);
  return response.data;
};

export const getCurrentAILifePlan = async () => {
  const response = await api.get("/life/ai/current-plan/");
  return response.data;
};

export const generateDailyPlan = async () => {
  const response = await api.post("/life/ai/daily-plan/");
  return response.data;
};

export const generateWeeklyReport = async () => {
  const response = await api.post("/life/ai/weekly-report/");
  return response.data;
};