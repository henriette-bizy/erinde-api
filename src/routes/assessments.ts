import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

const fmt = (a: { id: string; userId: string; symptoms: string[]; severity: string; duration: string; riskLevel: string; score: number; recommendations: string[]; date: Date }) => ({
  id: a.id,
  userId: a.userId,
  symptoms: a.symptoms,
  severity: a.severity,
  duration: a.duration,
  riskLevel: a.riskLevel as "low" | "moderate" | "high",
  score: a.score,
  recommendations: a.recommendations,
  date: a.date.toISOString(),
});

// POST /api/assessments
router.post("/", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const { symptoms, severity, duration, riskLevel, score, recommendations } = req.body;
  if (!symptoms || !severity || !duration || !riskLevel || score == null) {
    res.status(400).json({ message: "Missing required assessment fields." });
    return;
  }
  const assessment = await prisma.assessment.create({
    data: {
      userId: req.userId!,
      symptoms,
      severity,
      duration,
      riskLevel,
      score,
      recommendations: recommendations ?? [],
    },
  });
  res.status(201).json({ assessment: fmt(assessment) });
});

// GET /api/assessments
router.get("/", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const assessments = await prisma.assessment.findMany({
    where: { userId: req.userId },
    orderBy: { date: "desc" },
  });
  res.json({ assessments: assessments.map(fmt) });
});

// GET /api/assessments/:id
router.get("/:id", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const assessment = await prisma.assessment.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!assessment) { res.status(404).json({ message: "Assessment not found." }); return; }
  res.json({ assessment: fmt(assessment) });
});

export default router;
