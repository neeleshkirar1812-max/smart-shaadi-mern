import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";
import { memoryStore } from "../data/store.js";
import { User, Wedding } from "../models/index.js";
import { isDbConnected } from "../data/dbHelper.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "smart_shaadi_super_secret_jwt_key_2026";

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.name, email: user.email },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function sanitizeUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    city: u.city
  };
}

async function findUserByEmail(email) {
  const normalized = email.toLowerCase().trim();
  if (isDbConnected()) {
    const dbUser = await User.findOne({ email: normalized }).lean();
    if (dbUser) return dbUser;
  }
  return memoryStore.users.find(u => u.email.toLowerCase() === normalized) || null;
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role = "couple", city = "Delhi NCR" } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ detail: "Name, email, and password are required." });
    }

    const allowedRoles = ["couple", "vendor"];
    const safeRole = allowedRoles.includes(role) ? role : "couple";

    if (await findUserByEmail(email)) {
      return res.status(400).json({ detail: "An account with this email already exists." });
    }

    const passwordHash = bcrypt.hashSync(password, 8);
    const newUser = {
      id: "u_" + uuidv4().slice(0, 8),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: safeRole,
      city
    };

    memoryStore.users.push(newUser);
    if (isDbConnected()) {
      await User.create({
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        password: passwordHash,
        role: newUser.role,
        city: newUser.city
      });
    }

    if (safeRole === "couple") {
      const starterWedding = {
        userId: newUser.id,
        coupleName: newUser.name,
        weddingDate: "2026-12-15",
        city,
        budget: 2000000,
        spent: 0,
        guestCount: 250,
        faith: "Hindu Vivah",
        theme: "Royal Elegance",
        tasks: [
          { id: "t_" + uuidv4().slice(0, 6), text: "Finalize wedding venue and booking advance", done: false, category: "Venue" },
          { id: "t_" + uuidv4().slice(0, 6), text: "Shortlist photography & cinematic film team", done: false, category: "Photo" },
          { id: "t_" + uuidv4().slice(0, 6), text: "Curate guest list for invitations", done: false, category: "Guests" }
        ],
        schedule: []
      };
      memoryStore.weddings[newUser.id] = starterWedding;
      if (isDbConnected()) {
        await Wedding.create(starterWedding);
      }
    }

    const token = signToken(newUser);
    res.json({ token, user: sanitizeUser(newUser) });
  } catch (err) {
    res.status(500).json({ detail: "Registration failed: " + err.message });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ detail: "Email and password are required." });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ detail: "Invalid email or credentials." });
    }

    const hash = user.password || user.passwordHash;
    const isMatch = hash ? bcrypt.compareSync(password, hash) : false;
    if (!isMatch) {
      return res.status(401).json({ detail: "Incorrect password." });
    }

    const token = signToken(user);
    res.json({ token, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ detail: "Login failed: " + err.message });
  }
});

// GET /api/auth/me
router.get("/me", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ detail: "No authentication token provided." });
    }

    const token = authHeader.replace(/^Bearer\s+/, "");
    const decoded = jwt.verify(token, JWT_SECRET);

    let user = null;
    if (isDbConnected()) {
      user = await User.findOne({ id: decoded.id }).lean();
    }
    if (!user) {
      user = memoryStore.users.find(u => u.id === decoded.id);
    }

    if (!user) {
      return res.status(404).json({ detail: "User not found." });
    }

    res.json(sanitizeUser(user));
  } catch {
    res.status(401).json({ detail: "Session expired or invalid." });
  }
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
  res.json({ success: true, message: "Logged out successfully." });
});

export default router;
