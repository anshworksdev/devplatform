import mongoose, { Schema, Document } from "mongoose";

export const goals = ["Coding partner", "Project collaboration", "Study buddy", "Hackathon teammate"];
export const levels = ["", "Beginner", "Intermediate", "Advanced"];
export const schedules = ["", "Under 1 hour", "1-2 hours", "2-4 hours", "4+ hours", "Flexible"];

export interface Collaboration {
  available: boolean;
  goals: string[];
  experience: string;
  technologies: string[];
  dailyAvailability: string;
  description: string;
}

export interface IUser extends Document {
  collaboration: Collaboration;
  name: string;
  username: string;
  password: string;
  bio?: string;
  location?: string;
  avatar?: string;
  skills: string[];
  socialLinks: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    instagram?: string;
    website?: string;
    portfolio?: string;
    resume?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    bio: {
      type: String,
      maxlength: 500,
      default: "",
    },

    location: {
      type: String,
      default: "",
    },

    avatar: {
      type: String,
      default: "",
    },

    skills: {
      type: [String],
      default: [],
    },

    collaboration: {
      available: { type: Boolean, default: false },
      goals: { type: [String], enum: goals, default: [] },
      experience: { type: String, enum: levels, default: "" },
      technologies: { type: [{ type: String, maxlength: 50 }], default: [] },
      dailyAvailability: { type: String, enum: schedules, default: "" },
      description: { type: String, maxlength: 500, default: "" },
    },

    socialLinks: {
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      twitter: { type: String, default: "" },
      instagram: { type: String, default: "" },
      website: { type: String, default: "" },
      portfolio: { type: String, default: "" },
      resume: { type: String, default: "" },
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ createdAt: -1, _id: -1 });

const User = mongoose.model<IUser>("User", userSchema);

export default User;