import { createContext } from "react";

export interface Collaboration {
  available: boolean;
  goals: string[];
  experience: string;
  technologies: string[];
  dailyAvailability: string;
  description: string;
}

export interface User {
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

export type ProfileUpdate = Partial<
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
