import express from "express";
import jwt from "jsonwebtoken";
import { protect } from "../middleware/auth.js";
import { register, login, user } from "../controller/auth.controller.js";

const router = express.Router();

router.post("/register", register);

router.post("/login", login);

router.get("/me", protect, user);

export default router;
