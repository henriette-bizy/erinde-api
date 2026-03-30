import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth";
import assessmentRoutes from "./routes/assessments";

dotenv.config();

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || "*",
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json());

// Health check — graders can verify the API is live
app.get("/health", (_, res) => {
  res.json({ status: "ok", service: "erinde-api", version: "1.0.0", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/assessments", assessmentRoutes);

// 404 fallback for unknown routes
app.use((_, res) => {
  res.status(404).json({ message: "Route not found." });
});

// Export for Vercel serverless
export default app;

// Only start a local server outside of Vercel
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`✅  e-RINDE API running on http://localhost:${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/health`);
  });
}
