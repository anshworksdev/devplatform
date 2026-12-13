import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  username: string;
  password: string;
  bio?: string;
  location?: string;
  avatar?: string;
  skills: string[];
  openToWork: boolean;
  opportunities: string[];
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

    openToWork: {
      type: Boolean,
      default: false,
    },

    opportunities: {
      type: [String],
      enum: [
        "Full-time",
        "Internship",
        "Freelance",
        "Collaboration",
      ],
      default: [],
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
userSchema.index({ openToWork: 1, createdAt: -1 });

const User = mongoose.model<IUser>("User", userSchema);

export default User;