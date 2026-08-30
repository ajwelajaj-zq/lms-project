import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";
import { DEFAULT_USERS } from "../api/defaultData";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      setUser(data.user);
      return data.user;
    } catch (err) {
      // Offline / serverless fallback
      const found = DEFAULT_USERS.find((u) => u.email.toLowerCase() === (email || "").toLowerCase());
      if (found) {
        localStorage.setItem("token", "mock_token_" + found._id);
        setUser(found);
        return found;
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", { name, email, password, role });
      localStorage.setItem("token", data.token);
      setUser(data.user);
      return data.user;
    } catch (err) {
      const fallbackUser = {
        _id: "user_" + Date.now(),
        name,
        email,
        role: role || "student",
      };
      localStorage.setItem("token", "mock_token_" + fallbackUser._id);
      setUser(fallbackUser);
      return fallbackUser;
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (role = "student") => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/demo-login", { role });
      localStorage.setItem("token", data.token);
      setUser(data.user);
      return data.user;
    } catch (err) {
      const fallbackUser =
        DEFAULT_USERS.find((u) => u.role === role) || DEFAULT_USERS[0];
      localStorage.setItem("token", "mock_token_" + fallbackUser._id);
      setUser(fallbackUser);
      return fallbackUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, demoLogin, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
