import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("nw_token");
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem("nw_token");
        localStorage.removeItem("nw_user");
      })
      .finally(() => setLoading(false));
  }, []);

  async function signup(fullName, email, password) {
    const { data } = await api.post("/auth/signup", { fullName, email, password });
    localStorage.setItem("nw_token", data.token);
    setUser(data.user);
  }

  async function login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("nw_token", data.token);
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("nw_token");
    setUser(null);
    window.location.href = "/login";
  }

  function refreshUser(updated) {
    setUser(updated);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
