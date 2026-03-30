import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";
import { requireAuth, AuthRequest } from "../middleware/auth";

const router = Router();
const prisma = new PrismaClient();

const signToken = (userId: string): string =>
  jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: "30d" });

const safeUser = (u: { id: string; name: string; email: string; age: string | null; gender: string | null; location: string | null; createdAt: Date }) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  age: u.age ?? "",
  gender: u.gender ?? "",
  location: u.location ?? "",
  createdAt: u.createdAt.toISOString(),
});

// POST /api/auth/register
router.post("/register", async (req: Request, res: Response): Promise<void> => {
  const { name, email, password, age, gender, location } = req.body;
  if (!name || !email || !password) {
    res.status(400).json({ message: "Name, email and password are required." });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ message: "Password must be at least 8 characters." });
    return;
  }
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    res.status(409).json({ message: "An account with this email already exists." });
    return;
  }
  const hashed = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, password: hashed, age, gender, location },
  });
  res.status(201).json({ user: safeUser(user), token: signToken(user.id) });
});

// POST /api/auth/login
router.post("/login", async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ message: "Email and password are required." });
    return;
  }
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    res.status(401).json({ message: "Invalid email or password." });
    return;
  }
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    res.status(401).json({ message: "Invalid email or password." });
    return;
  }
  res.json({ user: safeUser(user), token: signToken(user.id) });
});

// GET /api/auth/me
router.get("/me", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) { res.status(404).json({ message: "User not found." }); return; }
  res.json({ user: safeUser(user) });
});

// PATCH /api/auth/me
router.patch("/me", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  const { name, age, gender, location } = req.body;
  const user = await prisma.user.update({
    where: { id: req.userId },
    data: { name, age, gender, location },
  });
  res.json({ user: safeUser(user) });
});

// DELETE /api/auth/me
router.delete("/me", requireAuth, async (req: AuthRequest, res: Response): Promise<void> => {
  await prisma.user.delete({ where: { id: req.userId } });
  res.status(204).send();
});

export default router;
