import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/auth/me")
      .then((response) => setUser(response.data.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password, rememberMe = false) => {
    const response = await api.post("/auth/login", { email, password, rememberMe });
    setUser(response.data.data.user);
    return response.data;
  };

  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", { name, email, password });
    setUser(response.data.data.user);
    return response.data;
  };

  const googleLogin = async (credential, rememberMe = false) => {
    const response = await api.post("/auth/google", { credential, rememberMe });
    setUser(response.data.data.user);
    return response.data;
  };

  const linkGoogleAccount = async (credential) => {
    const response = await api.post("/auth/google/link", { credential });
    setUser(response.data.data.user);
    return response.data;
  };

  const logout = async () => {
    const request = api.post("/auth/logout").catch(() => {});
    setUser(null);
    navigate("/", { replace: true });
    await request;
  };

  const updateProfile = async (name) => {
    const response = await api.patch("/auth/profile", { name });
    setUser(response.data.data.user);
    return response.data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, googleLogin, linkGoogleAccount, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
