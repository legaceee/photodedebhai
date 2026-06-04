"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { API_BASE_URL } from "../lib/api";

type AppUser = {
  id: string;
  username: string;
  email: string;
  profilePhotoUrl?: string | null;
};

type AppContextValue = {
  user: AppUser | null;
  status: "idle" | "loading" | "ready" | "error";
  refreshUser: () => Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [status, setStatus] = useState<AppContextValue["status"]>("idle");

  const refreshUser = useCallback(async () => {
    setStatus("loading");
    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/auth/whoAmI`, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        setUser(null);
        setStatus("error");
        return;
      }
      const payload = await response.json();
      const data = payload?.data ?? {};
      setUser({
        id: data.id ?? "",
        username: data.username ?? "",
        email: data.email ?? "",
        profilePhotoUrl:
          data.profilePhotoUrl ?? data.profilePhotUrl ?? data.profilePhotourl,
      });
      setStatus("ready");
    } catch (error) {
      console.error(error);
      setUser(null);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const value = useMemo(
    () => ({
      user,
      status,
      refreshUser,
    }),
    [user, status, refreshUser],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
