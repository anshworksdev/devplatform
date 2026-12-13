import { Response } from "express";
import { isObjectIdOrHexString } from "mongoose";
import { AuthRequest } from "../middleware/authMiddleware";
import User, { goals, levels } from "../models/User";
import { ensureMatch } from "./matchController";
import Swipe from "../models/Swipe";

export async function discover(req: AuthRequest, res: Response) {
  const { skill = "", experience = "", goal = "" } = req.query;
  if (!req.userId) return res.status(401).json({ message: "Sign in required" });
  if (
    typeof skill !== "string" || skill.length > 50 ||
    typeof experience !== "string" || !levels.includes(experience) ||
    typeof goal !== "string" || (goal && !goals.includes(goal))
  ) {
    return res.status(400).json({ message: "Invalid discovery filters" });
  }

  try {
    const seen = await Swipe.distinct("to", { from: req.userId });
    const filter: Record<string, unknown> = {
      _id: { $nin: [req.userId, ...seen] },
      "collaboration.available": true,
    };

    if (experience) filter["collaboration.experience"] = experience;
    if (goal) filter["collaboration.goals"] = goal;
    if (skill.trim()) {
      const escaped = skill.trim().replace(/[.*+?^${}|[\]\\]/g, "\\$&");
      filter.skills = new RegExp("^" + escaped + "$", "i");
    }

    const developer = await User.findOne(filter)
      .sort({ createdAt: -1, _id: -1 })
      .select("name username location bio skills collaboration");

    res.set("Cache-Control", "no-store").json({ developer });
  } catch {
    res.status(500).json({ message: "Could not load developers" });
  }
}

export async function decide(req: AuthRequest, res: Response) {
  const from = req.userId;
  const to = req.params.id;
  const decision = req.body?.decision;
  if (!from) return res.status(401).json({ message: "Sign in required" });
  if (typeof to !== "string" || !isObjectIdOrHexString(to) || to.toLowerCase() === from.toLowerCase()) {
    return res.status(400).json({ message: "Invalid developer" });
  }
  if (decision !== "interested" && decision !== "pass") {
    return res.status(400).json({ message: "Invalid decision" });
  }

  try {
    const available = await User.exists({ _id: to, "collaboration.available": true });
    if (!available) return res.status(404).json({ message: "Developer unavailable" });

    await Swipe.create({ from, to, decision });
    const mutual = decision === "interested" &&
      await Swipe.exists({ from: to, to: from, decision: "interested" });
    const match = mutual ? await ensureMatch(from, to) : null;
    return res.status(201).json({ decision, matched: Boolean(match?.active) });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) {
      return res.status(409).json({ message: "Decision already recorded" });
    }
    return res.status(500).json({ message: "Could not save decision" });
  }
}
