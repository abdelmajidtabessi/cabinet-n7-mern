import { Router } from "express";
import bcrypt from "bcrypt";
import User from "../models/User.js";
import { connectDB, getDBStatus } from "../db.js";
import { requireAuth, signToken } from "../utils/auth.js";

const router = Router();
const adminUser = process.env.ADMIN_USER;
const adminPass = process.env.ADMIN_PASS;

router.post("/signup", async (req, res, next) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Nom, email et mot de passe sont requis." });
  }

  await connectDB();
  const status = getDBStatus();
  if (!status.ready) {
    return res.status(503).json({ error: "Base de données indisponible pour l'inscription." });
  }

  try {
    const username = email.trim().toLowerCase();
    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(409).json({ error: "Un compte existe déjà avec cette adresse e-mail." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      username,
      email: username,
      passwordHash,
      role: "client",
    });

    const token = signToken({ role: user.role, username: user.username, name: user.name });
    res.status(201).json({ token, user: user.toJSON() });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Nom d'utilisateur ou mot de passe manquant." });
  }

  await connectDB();
  const status = getDBStatus();
  const identifier = username.trim().toLowerCase();

  if (status.ready) {
    try {
      const user = await User.findOne({ $or: [{ username: identifier }, { email: identifier }] });
      if (user && (await bcrypt.compare(password, user.passwordHash))) {
        const token = signToken({ role: user.role, username: user.username, name: user.name });
        return res.json({ token, user: user.toJSON() });
      }
    } catch (err) {
      return next(err);
    }
  }

  if (adminUser && adminPass && username === adminUser && password === adminPass) {
    const token = signToken({ role: "admin", username: adminUser, name: "Administrateur" });
    return res.json({ token, user: { username: adminUser, role: "admin", name: "Administrateur" } });
  }

  res.status(401).json({ error: "Identifiants invalides." });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user });
});

export default router;
