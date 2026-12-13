
import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/authRoutes";
import authMiddleware from "./middleware/authMiddleware";
import { listMatches, unmatch } from "./controllers/matchController";
import discoveryRoutes from "./routes/discoveryRoutes";
import userRoutes from "./routes/userRoutes";

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const MONGO_URI = process.env.MONGO_URI;

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());

app.get("/api/matches", authMiddleware, listMatches);
app.delete("/api/matches/:id", authMiddleware, unmatch);

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/discover", discoveryRoutes);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

async function start() {
  if (!MONGO_URI) {
    console.error("MONGO_URI is missing in server/.env");
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  }
}

start();
