import express from "express";
import { protect } from "../middleware/auth.js";
import {
  getUserProgress,
  toggleProblemProgress,
} from "../controller/progress.controller.js";

const router = express.Router();

router.get("/", protect, getUserProgress);

router.put("/toggle/:problemId", protect, toggleProblemProgress);

export default router;
