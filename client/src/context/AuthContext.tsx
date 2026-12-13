import { createContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import api from "../lib/api";

export interface Collaboration {
  available: boolean;
  goals: string[];
  experience: string;
  technologies: string[];
  dailyAvailability: string;
  description: string;
}

interface User {
  collaboration?: Collaboration;
  id?: string;
  _id?: string;
  name: string;
  username: string;
  bio?: string;
  location?: string;
  avatar?: string;
  skills?: string[];
  socialLinks?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    website?: string;
    portfolio?: string;
    resume?: string;
  };
}

type ProfileUpdate = Partial<
  Pick<
    User,
    "name" | "bio" | "location" | "skills" | "socialLinks" | "collaboration"
  >
>;

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: ProfileUpdate) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/api/auth/me");
        setUser(response.data.user);
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  const login = async (username: string, password: string) => {
    const response = await api.post("/api/auth/login", {
      username,
      password,
    });

    localStorage.setItem("token", response.data.token);

    const profileResponse = await api.get("/api/auth/me");
    setUser(profileResponse.data.user);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const updateProfile = async (data: ProfileUpdate) => {
    const response = await api.patch("/api/users/me", data);
    setUser(response.data.user);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};
