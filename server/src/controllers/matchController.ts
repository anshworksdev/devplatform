import { Response } from "express";
import { isObjectIdOrHexString } from "mongoose";
import { AuthRequest } from "../middleware/authMiddleware";
import Match from "../models/Match";
import Swipe from "../models/Swipe";
import User from "../models/User";

// Both directions use the same key. Never reactivate a closed match.
export async function ensureMatch(a: string, b: string) {
  const [first, second] = [a.toLowerCase(), b.toLowerCase()].sort();
  const pair = { first, second };
  try {
    return await Match.findOneAndUpdate(pair, { $setOnInsert: pair }, { upsert: true, new: true });
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error;
    return Match.findOne(pair);
  }
}

// Include older mutual likes and interrupted match saves.
async function recoverMatches(me: string, known: string[]) {
  const likes = await Swipe.distinct("to", {
    from: me,
    decision: "interested",
    to: { $nin: known },
  });
  if (!likes.length) return [];

  const mutual = await Swipe.distinct("from", {
    to: me,
    decision: "interested",
    from: { $in: likes },
  });
  const recovered = [];
  for (const id of mutual) {
    const match = await ensureMatch(me, String(id));
    if (match) recovered.unshift(match);
  }
  return recovered;
}

export async function listMatches(req: AuthRequest, res: Response) {
  const me = req.userId;
  if (!me) return res.sendStatus(401);
  try {
    const membership = { $or: [{ first: me }, { second: me }] };
    const records = await Match.find(membership).sort({ createdAt: -1 });
    const partner = (match: (typeof records)[number]) =>
      String(match.first) === me ? String(match.second) : String(match.first);

    // Closed matches count as known pairs so recovery cannot undo an unmatch.
    const recovered = await recoverMatches(me, records.map(partner));
    const active = [...recovered, ...records].filter((match) => match.active);
    const users = await User.find({ _id: { $in: active.map(partner) } }).select(
      "name username location bio skills socialLinks",
    );
    const byId = new Map(users.map((user) => [String(user._id), user]));
    const matches = active
      .map((match) => ({
        id: match._id,
        developer: byId.get(partner(match)),
      }))
      .filter((item) => item.developer);
    return res.set("Cache-Control", "no-store").json({ matches });
  } catch {
    return res.status(500).json({ message: "Could not load matches" });
  }
}

export async function unmatch(req: AuthRequest, res: Response) {
  const me = req.userId;
  if (!me) return res.sendStatus(401);
  if (!isObjectIdOrHexString(req.params.id)) return res.sendStatus(400);
  try {
    const result = await Match.updateOne(
      {
        _id: req.params.id,
        active: true,
        $or: [{ first: me }, { second: me }],
      },
      { $set: { active: false } },
    );
    return res.sendStatus(result.modifiedCount ? 204 : 404);
  } catch {
    return res.status(500).json({ message: "Could not remove match" });
  }
}
