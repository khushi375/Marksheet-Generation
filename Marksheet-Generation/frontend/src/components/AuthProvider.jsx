import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

const TOKEN_KEY = "rms_access_token";
const USER_KEY = "rms_user";

export const AuthProvider = ({ children }) => {
  // Safely get initial state from localStorage
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch (error) {
      console.error("Error accessing localStorage:", error);
      return null;
    }
  });
  
  const [user, setUser] = useState(() => {
    try {
      const u = localStorage.getItem(USER_KEY);
      const parsed = u ? JSON.parse(u) : null;
      // Ensure isSuperAdmin flag is set
      if (parsed) {
        parsed.isSuperAdmin = parsed.isSuperAdmin || false;
      }
      return parsed;
    } catch (error) {
      console.error("Error parsing user from localStorage:", error);
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  /* =====================
     LOGIN
  ===================== */
  const login = (token, user) => {
    try {
      setLoading(true);
      // Store user with isSuperAdmin flag
      const userData = { ...user, isSuperAdmin: user.isSuperAdmin || false };
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
      setToken(token);
      setUser(userData);
    } catch (error) {
      console.error("Error saving to localStorage:", error);
      // Still set state even if localStorage fails
      const userData = { ...user, isSuperAdmin: user.isSuperAdmin || false };
      setToken(token);
      setUser(userData);
    } finally {
      setLoading(false);
    }
  };

  /* =====================
     LOGOUT
  ===================== */
  const logout = () => {
    try {
      setLoading(true);
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (error) {
      console.error("Error removing from localStorage:", error);
    } finally {
      setToken(null);
      setUser(null);
      setLoading(false);
    }
  };

  const isLoggedIn = !!token;

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isLoggedIn,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

/* =====================
   CUSTOM HOOK
===================== */
export const useAuth = () => {
  return useContext(AuthContext);
};
