import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware";
import { discover, decide } from "../controllers/discoveryController";

const router = Router();

router.use(authMiddleware);
router.get("/", discover);
router.post("/:id", decide);

export default router;
