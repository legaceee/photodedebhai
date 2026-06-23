import { create } from "zustand";
import { api } from "../lib/api";

interface User {
  id: string;
  username: string;
  email: string;
  profilePhotUrl?: string;
}

interface UserState {
  user: User | null;
  isLoading: boolean;
  fetchUser: () => Promise<void>;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isLoading: true,
  fetchUser: async () => {
    const res = await api.get("/auth/whoAmI");

    set({
      user: res.data.data,
    });
  },
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
}));
