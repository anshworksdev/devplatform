import { Router } from "express";
import {
  updateProfile,
  getPublicProfile,
  getDevelopers,
  getTrendingSkills,
  recordProfileView,
} from "../controllers/userController";
import authMiddleware from "../middleware/authMiddleware";

const router = Router();

router.patch("/me", authMiddleware, updateProfile);

router.get("/", getDevelopers);

router.get("/trending-skills", getTrendingSkills);

router.post(
  "/:username/view",
  authMiddleware,
  recordProfileView
);

router.get("/:username", getPublicProfile);

export default router;