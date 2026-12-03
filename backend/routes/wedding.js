import express from "express";
import { v4 as uuidv4 } from "uuid";
import { memoryStore } from "../data/store.js";
import { Wedding } from "../models/index.js";
import { isDbConnected } from "../data/dbHelper.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Protect all wedding planner routes for authenticated couples & admins
router.use(authenticateToken);
router.use(requireRole("couple", "admin"));

function resolveTargetUserId(req) {
  if (req.user.role === "admin") {
    return req.query.userId || "u_couple";
  }
  return req.user.id;
}

function buildDefaultWedding(userId, coupleName = "Ananya & Kabir") {
  return {
    userId,
    coupleName,
    weddingDate: "2026-11-28",
    city: "Udaipur, Rajasthan",
    budget: 2500000,
    spent: 1280000,
    guestCount: 350,
    faith: "Hindu Vivah",
    theme: "Royal Rajputana Pastel Romance",
    tasks: [
      { id: "t1", text: "Lock the royal palace venue in Udaipur", done: true, category: "Venue" },
      { id: "t2", text: "Book Wedmoire photography & cinematic drone team", done: true, category: "Photo" },
      { id: "t3", text: "Finalize Royal Shahi Dawat 4-meal catering menu", done: true, category: "Catering" },
      { id: "t4", text: "Finalize Pandit Ji for Vedic Saat Phere ceremony", done: false, category: "Ritual" },
      { id: "t5", text: "Confirm Floral Mandap & Fairy Lights design", done: false, category: "Decor" }
    ],
    schedule: [
      { id: "s1", event: "Ganesh Sthapana & Haldi", date: "2026-11-26", time: "10:30 AM", location: "Poolside Lawn", dressCode: "Yellow Floral Kurtas & Lehengas" },
      { id: "s2", event: "Grand Royal Sangeet Night", date: "2026-11-26", time: "07:30 PM", location: "Courtyard Ballroom", dressCode: "Glamorous Indo-Western & Tuxedos" }
    ]
  };
}

async function getOrCreateWedding(userId, coupleName) {
  if (isDbConnected()) {
    let doc = await Wedding.findOne({ userId });
    if (!doc) {
      const seed = memoryStore.weddings[userId] || buildDefaultWedding(userId, coupleName);
      doc = await Wedding.create(seed);
    }
    return { doc, isMongo: true };
  }

  if (!memoryStore.weddings[userId]) {
    memoryStore.weddings[userId] = buildDefaultWedding(userId, coupleName);
  }
  return { doc: memoryStore.weddings[userId], isMongo: false };
}

// GET /api/wedding - Couple wedding dashboard data
router.get("/", async (req, res) => {
  try {
    const userId = resolveTargetUserId(req);
    const { doc, isMongo } = await getOrCreateWedding(userId, req.user.name);
    res.json(isMongo ? doc.toObject() : doc);
  } catch (err) {
    res.status(500).json({ detail: "Failed to load wedding plan: " + err.message });
  }
});

// PUT /api/wedding & PATCH /api/wedding - Update couple wedding details
async function handleUpdateWedding(req, res) {
  try {
    const userId = resolveTargetUserId(req);
    const { doc, isMongo } = await getOrCreateWedding(userId, req.user.name);
    const updates = { ...req.body };
    delete updates.userId;
    delete updates._id;
    if (updates.totalBudget !== undefined && updates.budget === undefined) {
      updates.budget = Number(updates.totalBudget);
    }

    if (isMongo) {
      Object.assign(doc, updates);
      await doc.save();
      memoryStore.weddings[userId] = doc.toObject();
      return res.json(doc.toObject());
    }

    memoryStore.weddings[userId] = { ...doc, ...updates, userId };
    res.json(memoryStore.weddings[userId]);
  } catch (err) {
    res.status(500).json({ detail: "Failed to update wedding plan: " + err.message });
  }
}

router.put("/", handleUpdateWedding);
router.patch("/", handleUpdateWedding);

// POST /api/wedding/tasks - Add checklist task
router.post("/tasks", async (req, res) => {
  try {
    const userId = resolveTargetUserId(req);
    const { text, category = "General", dueDate = "" } = req.body;
    if (!text) {
      return res.status(400).json({ detail: "Task text is required." });
    }

    const newTask = {
      id: "t_" + uuidv4().slice(0, 6),
      text,
      done: false,
      category,
      dueDate
    };

    const { doc, isMongo } = await getOrCreateWedding(userId, req.user.name);
    doc.tasks.push(newTask);
    if (isMongo) {
      await doc.save();
      memoryStore.weddings[userId] = doc.toObject();
    }

    res.status(201).json(newTask);
  } catch (err) {
    res.status(500).json({ detail: "Failed to add task: " + err.message });
  }
});

// PATCH /api/wedding/tasks/:id/toggle - Flip done status
router.patch("/tasks/:id/toggle", async (req, res) => {
  try {
    const userId = resolveTargetUserId(req);
    const { doc, isMongo } = await getOrCreateWedding(userId, req.user.name);
    const task = doc.tasks.find(t => t.id === req.params.id);

    if (!task) {
      return res.status(404).json({ detail: "Task not found." });
    }

    task.done = typeof req.body?.done === "boolean" ? req.body.done : !task.done;
    if (isMongo) {
      await doc.save();
      memoryStore.weddings[userId] = doc.toObject();
    }

    res.json(isMongo ? task.toObject() : task);
  } catch (err) {
    res.status(500).json({ detail: "Failed to toggle task: " + err.message });
  }
});

// PATCH /api/wedding/tasks/:id - Update or toggle task
router.patch("/tasks/:id", async (req, res) => {
  try {
    const userId = resolveTargetUserId(req);
    const { doc, isMongo } = await getOrCreateWedding(userId, req.user.name);
    const task = doc.tasks.find(t => t.id === req.params.id);

    if (!task) {
      return res.status(404).json({ detail: "Task not found." });
    }

    if (typeof req.body.done === "boolean") {
      task.done = req.body.done;
    } else if (!req.body.text && !req.body.category && !req.body.dueDate) {
      task.done = !task.done;
    }
    if (req.body.text) task.text = req.body.text;
    if (req.body.category) task.category = req.body.category;
    if (req.body.dueDate !== undefined) task.dueDate = req.body.dueDate;

    if (isMongo) {
      await doc.save();
      memoryStore.weddings[userId] = doc.toObject();
    }

    res.json(isMongo ? task.toObject() : task);
  } catch (err) {
    res.status(500).json({ detail: "Failed to update task: " + err.message });
  }
});

// DELETE /api/wedding/tasks/:id
router.delete("/tasks/:id", async (req, res) => {
  try {
    const userId = resolveTargetUserId(req);
    const { doc, isMongo } = await getOrCreateWedding(userId, req.user.name);
    doc.tasks = doc.tasks.filter(t => t.id !== req.params.id);

    if (isMongo) {
      await doc.save();
      memoryStore.weddings[userId] = doc.toObject();
    }

    res.json({ success: true, remaining: doc.tasks.length });
  } catch (err) {
    res.status(500).json({ detail: "Failed to delete task: " + err.message });
  }
});

// POST /api/wedding/schedule - Add schedule event
router.post("/schedule", async (req, res) => {
  try {
    const userId = resolveTargetUserId(req);
    const { event, date, time = "11:00 AM", location = "Courtyard Lawn", dressCode = "Pastel Royal" } = req.body;
    if (!event || !date) {
      return res.status(400).json({ detail: "Event title and date are required." });
    }

    const newEvent = {
      id: "s_" + uuidv4().slice(0, 6),
      event,
      date,
      time,
      location,
      dressCode
    };

    const { doc, isMongo } = await getOrCreateWedding(userId, req.user.name);
    doc.schedule.push(newEvent);

    if (isMongo) {
      await doc.save();
      memoryStore.weddings[userId] = doc.toObject();
    }

    res.status(201).json(newEvent);
  } catch (err) {
    res.status(500).json({ detail: "Failed to add schedule event: " + err.message });
  }
});

// DELETE /api/wedding/schedule/:id
router.delete("/schedule/:id", async (req, res) => {
  try {
    const userId = resolveTargetUserId(req);
    const { doc, isMongo } = await getOrCreateWedding(userId, req.user.name);
    doc.schedule = doc.schedule.filter(s => s.id !== req.params.id);

    if (isMongo) {
      await doc.save();
      memoryStore.weddings[userId] = doc.toObject();
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ detail: "Failed to delete schedule event: " + err.message });
  }
});

export default router;
