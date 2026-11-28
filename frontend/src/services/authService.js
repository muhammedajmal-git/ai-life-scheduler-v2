import api from "./api";
import {
  setAccessToken,
  clearAccessToken,
} from "./tokenStore";

export const loginUser = async (email, password) => {
  const response = await api.post("/auth/login/", {
    email,
    password,
  });

  setAccessToken(response.data.access);

  return response.data;
};

export const googleAuthUser = async (credential) => {
  const response = await api.post("/auth/google/", {
    credential,
  });

  setAccessToken(response.data.access);

  return response.data;
};

export const signupUser = async (userData) => {
  const response = await api.post("/auth/signup/", userData);

  return response.data;
};

export const refreshAccessToken = async () => {
  const response = await api.post("/auth/refresh/");

  setAccessToken(response.data.access);

  return response.data.access;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me/");

  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await api.patch("/auth/me/", profileData);
  return response.data;
};

export const changePassword = async (passwords) => {
  const response = await api.post("/auth/change-password/", passwords);
  return response.data;
};

export const deleteAccount = async (password) => {
  try {
    const response = await api.post("/auth/delete-account/", { password });
    return response.data;
  } finally {
    clearAccessToken();
  }
};

export const logoutUser = async () => {
  try {
    await api.post("/auth/logout/");
  } finally {
    clearAccessToken();
  }
};
export const getCSRFToken = async () => {
  const response = await api.get("/auth/csrf/");

  return response.data;
};