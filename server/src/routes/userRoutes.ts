import { Router } from "express";
import {
  updateProfile,
  getPublicProfile,
  getDevelopers,
} from "../controllers/userController";
import authMiddleware from "../middleware/authMiddleware";

const router = Router();

router.patch("/me", authMiddleware, updateProfile);

router.get("/", getDevelopers);

router.get("/:username", getPublicProfile);

export default router;