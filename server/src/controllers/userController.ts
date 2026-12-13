
import { Response } from "express";
import User from "../models/User";
import { AuthRequest } from "../middleware/authMiddleware";

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      user,
    });
  } catch {
    return res.status(500).json({
      message: "Failed to fetch user profile",
    });
  }
};
export const getPublicProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const username = String(req.params.username)
      .trim()
      .toLowerCase();

    const user = await User.findOne({ username })
      .select(
        "name username bio location avatar skills socialLinks createdAt"
      );

    if (!user) {
      return res.status(404).json({
        message: "Developer not found",
      });
    }

    return res.status(200).json({ user });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch developer profile",
    });
  }
};



export const updateProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { name, bio, location, skills, socialLinks } = req.body;

    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (name !== undefined) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (location !== undefined) user.location = location;
    if (skills !== undefined) user.skills = skills;

    if (socialLinks !== undefined) {
      user.socialLinks = {
        github: socialLinks.github ?? user.socialLinks.github,
        linkedin: socialLinks.linkedin ?? user.socialLinks.linkedin,
        twitter: socialLinks.twitter ?? user.socialLinks.twitter,
        instagram: socialLinks.instagram ?? user.socialLinks.instagram,
      };
    }

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    return res.status(400).json({
      message: "Failed to update profile",
    });
  }
};

export const getDevelopers = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const developers = await User.find()
      .select(
        "name username bio location avatar skills socialLinks createdAt"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({ developers });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch developers",
    });
  }
};