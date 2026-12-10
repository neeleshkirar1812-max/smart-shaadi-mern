import express from "express";
import { v4 as uuidv4 } from "uuid";
import { memoryStore } from "../data/store.js";
import { Vendor } from "../models/index.js";
import { isDbConnected } from "../data/dbHelper.js";
import { categoryMatches } from "../data/categoryHelper.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

// GET /api/vendors - List with category alias, city, search, and faith filtering
router.get("/", async (req, res) => {
  try {
    const { category, city, search, verified, featured, faith, venueType } = req.query;
    let list = isDbConnected()
      ? await Vendor.find().lean()
      : [...memoryStore.vendors];

    if (venueType && venueType !== "all") {
      const vtLow = venueType.toLowerCase();
      list = list.filter(v =>
        (v.venueType || v.type || "").toLowerCase().includes(vtLow) ||
        (v.tags && v.tags.some(t => t.toLowerCase().includes(vtLow)))
      );
    }

    if (faith && faith !== "All Traditions" && faith !== "all") {
      const fLow = faith.toLowerCase();
      list = list.filter(v =>
        v.faith === "All Traditions" ||
        (v.faith && v.faith.toLowerCase() === fLow) ||
        (v.faithTags && v.faithTags.some(t => t.toLowerCase().includes(fLow)))
      );
    }

    if (category && category !== "All vendors" && category !== "all") {
      list = list.filter(v => categoryMatches(v.category, category));
    }

    if (city && city !== "All cities" && city !== "All Cities" && city !== "all") {
      const cLow = city.toLowerCase().trim();
      list = list.filter(v => {
        const vc = (v.city || "").toLowerCase();
        const loc = (v.locality || "").toLowerCase();
        return vc === cLow || vc.includes(cLow) || cLow.includes(vc) || loc.includes(cLow);
      });
    }

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(v =>
        (v.name || "").toLowerCase().includes(q) ||
        (v.description || "").toLowerCase().includes(q) ||
        (v.category || "").toLowerCase().includes(q) ||
        (v.venueType || v.type || "").toLowerCase().includes(q) ||
        (v.locality || "").toLowerCase().includes(q) ||
        (v.city || "").toLowerCase().includes(q) ||
        (v.tags && v.tags.some(t => t.toLowerCase().includes(q))) ||
        (v.faithTags && v.faithTags.some(t => t.toLowerCase().includes(q)))
      );
    }

    if (verified === "true") {
      list = list.filter(v => v.verified);
    }

    if (featured === "true") {
      list = list.filter(v => v.featured);
    }

    res.json(list);
  } catch (err) {
    res.status(500).json({ detail: "Error fetching vendors: " + err.message });
  }
});

// GET /api/vendors/:id
router.get("/:id", async (req, res) => {
  try {
    const vendor = isDbConnected()
      ? await Vendor.findOne({ id: req.params.id }).lean()
      : memoryStore.vendors.find(v => v.id === req.params.id);

    if (!vendor) {
      return res.status(404).json({ detail: "Vendor not found." });
    }
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ detail: "Error loading vendor: " + err.message });
  }
});

// POST /api/vendors - Register/Add vendor listing
router.post("/", async (req, res) => {
  try {
    const { name, category, city, price, priceUnit = "onwards", description, image, contact, faith = "All Traditions" } = req.body;
    if (!name || !category || !city || !price) {
      return res.status(400).json({ detail: "Name, category, city, and price are required." });
    }

    const newVendor = {
      id: "v_" + uuidv4().slice(0, 8),
      name,
      category,
      city,
      faith,
      price,
      priceUnit,
      rating: 5.0,
      reviewsCount: 1,
      description: description || "Bespoke professional Indian wedding service.",
      image: image || "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80",
      coverImage: "https://images.unsplash.com/photo-1544077960-604201fe74bc?auto=format&fit=crop&w=1600&q=80",
      verified: false,
      featured: false,
      approval_status: "pending",
      faithTags: [faith],
      tags: ["New Listing", "Handcrafted Service"],
      contact: contact || "+91 90000 00000",
      experience: "3+ Years",
      eventsDone: 12,
      userId: req.user?.id || null
    };

    memoryStore.vendors.unshift(newVendor);
    if (isDbConnected()) {
      await Vendor.create(newVendor);
    }

    res.status(201).json(newVendor);
  } catch (err) {
    res.status(500).json({ detail: "Failed to add vendor: " + err.message });
  }
});

// PATCH /api/vendors/:id/approval - Admin only approval/rejection
router.patch("/:id/approval", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const { approved } = req.body;
    const approvalStatus = approved ? "approved" : "rejected";

    let vendor = memoryStore.vendors.find(v => v.id === req.params.id);
    if (vendor) {
      vendor.approval_status = approvalStatus;
      if (approved) vendor.verified = true;
    }

    if (isDbConnected()) {
      const dbVendor = await Vendor.findOneAndUpdate(
        { id: req.params.id },
        { $set: { approval_status: approvalStatus, ...(approved ? { verified: true } : {}) } },
        { new: true }
      ).lean();
      if (dbVendor) vendor = dbVendor;
    }

    if (!vendor) {
      return res.status(404).json({ detail: "Vendor not found." });
    }

    res.json({ success: true, vendor });
  } catch (err) {
    res.status(500).json({ detail: "Approval update failed: " + err.message });
  }
});

export default router;
