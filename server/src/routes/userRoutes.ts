import { Router } from "express";
import { updateProfile } from "../controllers/userController";
import authMiddleware from "../middleware/authMiddleware";

const router = Router();

router.patch("/me", authMiddleware, updateProfile);

export default router;