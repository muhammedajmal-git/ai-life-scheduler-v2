import { createContext, useContext, useEffect, useState } from "react";
import {
  loginUser,
  googleAuthUser,
  refreshAccessToken,
  getCurrentUser,
  logoutUser,
  getCSRFToken,
} from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = async (email, password) => {
    const data = await loginUser(email, password);
    setUser(data.user);
    return data;
  };

  const googleLogin = async (credential) => {
    const data = await googleAuthUser(credential);
    setUser(data.user);
    return data;
  };

  const updateUserData = (updatedUser) => {
    setUser((prev) => ({ ...prev, ...updatedUser }));
  };

  const restoreSession = async () => {
    try {
        await getCSRFToken();

        await refreshAccessToken();

      const currentUser = await getCurrentUser();

      setUser(currentUser);

      return true;
    } catch (error) {
      logoutUser();
      setUser(null);

      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
        await logoutUser();
    } finally {
        setUser(null);
    }
  };

  useEffect(() => {
    restoreSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        googleLogin,
        updateUserData,
        logout,
        restoreSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};