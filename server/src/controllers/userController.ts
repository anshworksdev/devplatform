import { Response } from "express";
import User, { goals, levels, schedules } from "../models/User";
import ProfileView from "../models/ProfileView";
import { AuthRequest } from "../middleware/authMiddleware";

const publicFields =
  "name username bio location avatar skills socialLinks createdAt";

const linkFields = [
  "github",
  "linkedin",
  "twitter",
  "instagram",
  "website",
  "portfolio",
  "resume",
] as const;

const isValidUrl = (value: unknown): value is string => {
  if (typeof value !== "string") return false;
  if (value.trim() === "") return true;
  if (value.length > 2048) return false;

  try {
    const url = new URL(value.trim());

    return (
      ["http:", "https:"].includes(url.protocol) &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
};

const escapeRegex = (value: string) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export const getMe = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const user = await User.findById(req.userId).select(publicFields + " collaboration updatedAt");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({ user });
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
      .select(publicFields + " collaboration");

    if (!user) {
      return res.status(404).json({
        message: "Developer not found",
      });
    }

    const profileViews = await ProfileView.countDocuments({
      profile: user._id,
    });

    return res.status(200).json({
      user: {
        ...user.toObject(),
        collaboration: user.collaboration?.available ? user.collaboration : undefined,
        profileViews,
      },
    });
  } catch {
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
    const {
      name,
      bio,
      location,
      skills,
      socialLinks,
    } = req.body;

    const user = await User.findById(req.userId).select(publicFields + " collaboration updatedAt");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.length > 100
      ) {
        return res.status(400).json({
          message: "Invalid name",
        });
      }

      user.name = name.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== "string" || bio.length > 500) {
        return res.status(400).json({
          message: "Invalid bio",
        });
      }

      user.bio = bio.trim();
    }

    if (location !== undefined) {
      if (
        typeof location !== "string" ||
        location.length > 100
      ) {
        return res.status(400).json({
          message: "Invalid location",
        });
      }

      user.location = location.trim();
    }

    if (skills !== undefined) {
      if (
        !Array.isArray(skills) ||
        skills.length > 30 ||
        !skills.every(
          (skill) =>
            typeof skill === "string" &&
            skill.length <= 50
        )
      ) {
        return res.status(400).json({
          message: "Invalid skills",
        });
      }

      user.skills = [
        ...new Set(
          skills
            .map((skill: string) => skill.trim())
            .filter(Boolean)
        ),
      ];
    }

    const preferences = req.body.collaboration;
    if (preferences !== undefined) {
      if (!preferences || typeof preferences !== "object" || Array.isArray(preferences)) {
        return res.status(400).json({ message: "Invalid collaboration preferences" });
      }

      const { available, experience, technologies, dailyAvailability, description } = preferences;
      const selectedGoals = preferences.goals;

      if (available !== undefined && typeof available !== "boolean") {
        return res.status(400).json({ message: "Invalid collaboration status" });
      }
      if (experience !== undefined && !levels.includes(experience)) {
        return res.status(400).json({ message: "Invalid experience level" });
      }
      if (dailyAvailability !== undefined && !schedules.includes(dailyAvailability)) {
        return res.status(400).json({ message: "Invalid daily availability" });
      }
      if (description !== undefined && (typeof description !== "string" || description.length > 500)) {
        return res.status(400).json({ message: "Use up to 500 characters for your collaboration description" });
      }
      if (selectedGoals !== undefined) {
        if (!Array.isArray(selectedGoals) || selectedGoals.length > goals.length ||
            !selectedGoals.every(goal => goals.includes(goal))) {
          return res.status(400).json({ message: "Invalid collaboration goals" });
        }
        user.collaboration.goals = [...new Set<string>(selectedGoals)];
      }
      if (technologies !== undefined) {
        if (!Array.isArray(technologies) || technologies.length > 20 ||
            !technologies.every(item => typeof item === "string" && item.trim() && item.length <= 50)) {
          return res.status(400).json({ message: "Use up to 20 technologies of 1-50 characters each" });
        }
        user.collaboration.technologies = [...new Set<string>(technologies.map(item => item.trim()))];
      }

      if (available !== undefined) user.collaboration.available = available;
      if (experience !== undefined) user.collaboration.experience = experience;
      if (dailyAvailability !== undefined) user.collaboration.dailyAvailability = dailyAvailability;
      if (description !== undefined) user.collaboration.description = description.trim();
    }

    if (socialLinks !== undefined) {
      if (
        !socialLinks ||
        typeof socialLinks !== "object" ||
        Array.isArray(socialLinks)
      ) {
        return res.status(400).json({
          message: "Invalid social links",
        });
      }

      for (const field of linkFields) {
        const value = socialLinks[field];

        if (value !== undefined && !isValidUrl(value)) {
          return res.status(400).json({
            message: `Invalid URL for ${field}`,
          });
        }
      }

      for (const field of linkFields) {
        const value = socialLinks[field];

        if (typeof value === "string") {
          user.set(`socialLinks.${field}`, value.trim());
        }
      }
    }

    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch {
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
    const search = String(req.query.search || "")
      .trim()
      .slice(0, 100);

    const skill = String(req.query.skill || "")
      .trim()
      .slice(0, 50);

    const requestedPage = Number(req.query.page || 1);

    const page =
      Number.isSafeInteger(requestedPage) &&
      requestedPage > 0
        ? Math.min(requestedPage, 10000)
        : 1;

    const limit = 12;

    const filter: Record<string, unknown> = {};

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");

      filter.$or = [
        { name: regex },
        { username: regex },
        { bio: regex },
        { location: regex },
        { skills: regex },
      ];
    }

    if (skill) {
      filter.skills = new RegExp(
        `^\\s*${escapeRegex(skill)}\\s*$`,
        "i"
      );
    }

    const total = await User.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const currentPage = Math.min(page, totalPages);

    const developers = await User.find(filter)
      .select(publicFields)
      .sort({ createdAt: -1, _id: -1 })
      .skip((currentPage - 1) * limit)
      .limit(limit);

    return res.status(200).json({
      developers,
      total,
      page: currentPage,
      totalPages,
    });
  } catch {
    return res.status(500).json({
      message: "Failed to fetch developers",
    });
  }
};

export const getTrendingSkills = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const skills = await User.aggregate([
      {
        $unwind: "$skills",
      },
      {
        $project: {
          skill: {
            $toLower: {
              $trim: { input: "$skills" },
            },
          },
        },
      },
      {
        $match: {
          skill: { $ne: "" },
        },
      },
      {
        $group: {
          _id: {
            user: "$_id",
            skill: "$skill",
          },
        },
      },
      {
        $group: {
          _id: "$_id.skill",
          count: { $sum: 1 },
        },
      },
      {
        $sort: {
          count: -1,
          _id: 1,
        },
      },
      {
        $limit: 10,
      },
      {
        $project: {
          _id: 0,
          skill: "$_id",
          count: 1,
        },
      },
    ]);

    return res.status(200).json({ skills });
  } catch {
    return res.status(500).json({
      message: "Failed to fetch trending skills",
    });
  }
};

export const recordProfileView = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const username = String(req.params.username)
      .trim()
      .toLowerCase();

    const user = await User.findOne({ username }).select("_id");

    if (!user) {
      return res.status(404).json({
        message: "Developer not found",
      });
    }

    if (!req.userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (String(user._id) !== req.userId) {
      try {
        await ProfileView.updateOne(
          {
            profile: user._id,
            viewer: req.userId,
          },
          {
            $setOnInsert: {
              profile: user._id,
              viewer: req.userId,
            },
          },
          {
            upsert: true,
          }
        );
      } catch (error) {
        if ((error as { code?: number }).code !== 11000) {
          throw error;
        }
      }
    }

    const profileViews = await ProfileView.countDocuments({
      profile: user._id,
    });

    return res.status(200).json({ profileViews });
  } catch {
    return res.status(500).json({
      message: "Failed to record profile view",
    });
  }
};