import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import rateLimit from "express-rate-limit";
import path from "path";
import connectDB from "./config/db.js";
import { fileURLToPath } from "url";
import authRoutes from "./routes/auth.js";
import topicRoutes from "./routes/topics.js";
import progressRoutes from "./routes/progress.js";
import { limiter, authLimiter } from "./middleware/rateLimiter.js";

// Create __dirname manually in ES Module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
dotenv.config({ path: path.join(__dirname, ".env") });

// Validate critical env vars before starting
const requiredEnv = ["MONGODB_URI", "JWT_SECRET"];
const missing = requiredEnv.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`FATAL: Missing environment variables: ${missing.join(", ")}`);
  console.error("Make sure backend/.env exists and is configured.");
  process.exit(1);
}

// Connect to database
connectDB();

const app = express();

// Trust proxy for express-rate-limit
app.set("trust proxy", 1);

// Middleware
app.use(cors());
app.use(express.json());
app.use("/api/", limiter);
app.use("/api/auth", authLimiter);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/progress", progressRoutes);

// Serve static assets in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/build")));
  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "../frontend", "build", "index.html"));
  });
}

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});
