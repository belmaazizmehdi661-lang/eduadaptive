import { create } from "zustand";
import { persist } from "zustand/middleware";
import Cookies from "js-cookie";
import type { User, ChildProfile } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  activeChild: ChildProfile | null;
  isLoading: boolean;
  setUser: (user: User, token: string) => void;
  setActiveChild: (child: ChildProfile) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      activeChild: null,
      isLoading: false,

      setUser: (user, token) => {
        Cookies.set("token", token, { expires: 7 });
        set({ user, token });
      },

      setActiveChild: (child) => set({ activeChild: child }),

      logout: () => {
        Cookies.remove("token");
        Cookies.remove("user");
        set({ user: null, token: null, activeChild: null });
      },
    }),
    { name: "edu-auth" }
  )
);
