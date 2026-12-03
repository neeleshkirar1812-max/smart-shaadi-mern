import express from "express";
import { v4 as uuidv4 } from "uuid";
import { memoryStore } from "../data/store.js";
import { Review, Lead } from "../models/index.js";
import { isDbConnected } from "../data/dbHelper.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

// GET /api/reviews - Public vendor review feed
router.get("/reviews", async (req, res) => {
  try {
    const { vendorName } = req.query;
    let list = isDbConnected()
      ? await Review.find().sort({ createdAt: -1 }).lean()
      : [...(memoryStore.reviews || [])];

    if (vendorName) {
      const target = vendorName.toLowerCase();
      list = list.filter(r => (r.vendorName || "").toLowerCase().includes(target));
    }

    res.json(list);
  } catch (err) {
    res.status(500).json({ detail: "Failed to fetch reviews: " + err.message });
  }
});

// POST /api/reviews - Submit verified couple review
router.post("/reviews", async (req, res) => {
  try {
    const {
      vendorName,
      rating = 5,
      title = "",
      reviewText,
      stickers = [],
      weddingDate = "",
      amountSpent = "",
      authorName = "Verified Couple"
    } = req.body;

    if (!vendorName?.trim() || !reviewText?.trim()) {
      return res.status(400).json({ detail: "Vendor name and review text are required." });
    }

    const newReview = {
      id: "rev_" + uuidv4().slice(0, 6),
      vendorName: vendorName.trim(),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      title: title.trim(),
      reviewText: reviewText.trim(),
      stickers: Array.isArray(stickers) ? stickers : [],
      weddingDate,
      amountSpent: String(amountSpent || ""),
      authorName: authorName || "Verified Couple",
      createdAt: new Date().toISOString()
    };

    memoryStore.reviews.unshift(newReview);
    if (isDbConnected()) {
      await Review.create(newReview);
    }

    res.status(201).json(newReview);
  } catch (err) {
    res.status(500).json({ detail: "Failed to publish review: " + err.message });
  }
});

// POST /api/leads - Capture Genie, Inhouse Service, or Newsletter lead
router.post("/leads", async (req, res) => {
  try {
    const {
      type = "genie",
      name = "",
      phone = "",
      email = "",
      city = "Delhi NCR",
      weddingDate = "",
      budget = "",
      serviceType = "",
      services = []
    } = req.body;

    if (type === "newsletter" && !email?.includes("@")) {
      return res.status(400).json({ detail: "Valid email address is required." });
    }
    if (type !== "newsletter" && !phone?.trim() && !name?.trim()) {
      return res.status(400).json({ detail: "Contact name or phone number is required." });
    }

    const newLead = {
      id: "lead_" + uuidv4().slice(0, 6),
      type: ["genie", "inhouse", "newsletter"].includes(type) ? type : "genie",
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      city,
      weddingDate,
      budget,
      serviceType,
      services: Array.isArray(services) ? services : [],
      createdAt: new Date().toISOString()
    };

    memoryStore.leads.unshift(newLead);
    if (isDbConnected()) {
      await Lead.create(newLead);
    }

    res.status(201).json(newLead);
  } catch (err) {
    res.status(500).json({ detail: "Failed to submit inquiry: " + err.message });
  }
});

// GET /api/leads - Admin oversight feed for inbound leads
router.get("/leads", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const leads = isDbConnected()
      ? await Lead.find().sort({ createdAt: -1 }).lean()
      : [...(memoryStore.leads || [])];
    res.json(leads);
  } catch (err) {
    res.status(500).json({ detail: "Failed to load leads: " + err.message });
  }
});

export default router;
