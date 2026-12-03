import express from "express";
import { v4 as uuidv4 } from "uuid";
import { memoryStore } from "../data/store.js";
import { Booking, Vendor } from "../models/index.js";
import { isDbConnected } from "../data/dbHelper.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

router.use(authenticateToken);

function nameMatchesVendor(candidateName = "", userName = "") {
  const c = candidateName.trim().toLowerCase();
  const u = userName.trim().toLowerCase();
  if (!c || !u || u.length < 4) return false;
  return c === u || c.includes(u) || u.includes(c);
}

async function getVendorIdsForUser(user) {
  const list = isDbConnected() ? await Vendor.find().lean() : memoryStore.vendors;
  const matched = new Set();

  for (const v of list) {
    if (v.userId && v.userId === user.id) matched.add(v.id);
    if (user.email === "wedmoire@smartshaadi.com" && v.id === "v8") matched.add(v.id);
    if (nameMatchesVendor(v.name, user.name)) {
      matched.add(v.id);
    }
  }
  return matched;
}

function bookingMatchesVendor(booking, user, matchedVendorIds) {
  if (booking.vendorId === user.id || matchedVendorIds.has(booking.vendorId)) return true;
  if (user.email === "wedmoire@smartshaadi.com" && (booking.vendorName || "").toLowerCase().includes("wedmoire")) {
    return true;
  }
  if (nameMatchesVendor(booking.vendorName, user.name)) {
    return true;
  }
  return false;
}

// GET /api/bookings - List bookings scoped strictly by authenticated role
router.get("/", requireRole("couple", "vendor", "admin"), async (req, res) => {
  try {
    const allBookings = isDbConnected()
      ? await Booking.find().sort({ createdAt: -1 }).lean()
      : [...memoryStore.bookings];

    if (req.user.role === "admin") {
      return res.json(allBookings);
    }

    if (req.user.role === "vendor") {
      const vendorIds = await getVendorIdsForUser(req.user);
      const scoped = allBookings.filter(b => bookingMatchesVendor(b, req.user, vendorIds));
      return res.json(scoped);
    }

    const coupleBookings = allBookings.filter(b => b.userId === req.user.id);
    res.json(coupleBookings);
  } catch (err) {
    res.status(500).json({ detail: "Failed to load bookings: " + err.message });
  }
});

// POST /api/bookings - Create new inquiry / booking
router.post("/", requireRole("couple", "admin"), async (req, res) => {
  try {
    const { vendorId, vendorName, eventDate, eventType, budget, notes, coupleName } = req.body;
    if (!vendorId) {
      return res.status(400).json({ detail: "Vendor ID is required." });
    }

    const newBooking = {
      id: "b_" + uuidv4().slice(0, 8),
      userId: req.user.id,
      coupleName: coupleName || req.user.name || "The Couple",
      vendorId,
      vendorName: vendorName || "Selected Vendor",
      eventDate: eventDate || "2026-11-28",
      eventType: eventType || "Wedding Main Event",
      budget: budget || "As per package",
      notes: notes || "Please check availability for our wedding.",
      status: "pending",
      quote: null,
      createdAt: new Date().toISOString()
    };

    memoryStore.bookings.unshift(newBooking);
    if (isDbConnected()) {
      await Booking.create(newBooking);
    }

    res.status(201).json(newBooking);
  } catch (err) {
    res.status(500).json({ detail: "Failed to create booking inquiry: " + err.message });
  }
});

// POST /api/bookings/:id/quote - Vendor or admin submits a quote
router.post("/:id/quote", requireRole("vendor", "admin"), async (req, res) => {
  try {
    const { amount, message, validUntil } = req.body;
    const numericAmount =
      typeof amount === "number"
        ? amount
        : Number(String(amount || "").replace(/[^0-9.]/g, ""));

    if (!numericAmount || Number.isNaN(numericAmount)) {
      return res.status(400).json({ detail: "Valid numeric quote amount is required." });
    }

    let booking = isDbConnected()
      ? await Booking.findOne({ id: req.params.id }).lean()
      : memoryStore.bookings.find(b => b.id === req.params.id);

    if (!booking) {
      return res.status(404).json({ detail: "Booking inquiry not found." });
    }

    if (req.user.role === "vendor") {
      const vendorIds = await getVendorIdsForUser(req.user);
      if (!bookingMatchesVendor(booking, req.user, vendorIds)) {
        return res.status(403).json({ detail: "Forbidden: inquiry belongs to another vendor studio." });
      }
    }

    const quote = {
      amount: numericAmount,
      message: message || "Here is our custom quotation for your wedding dates.",
      validUntil: validUntil || "2026-11-15",
      submittedAt: new Date().toISOString()
    };

    const memBooking = memoryStore.bookings.find(b => b.id === req.params.id);
    if (memBooking) {
      memBooking.quote = quote;
      memBooking.status = "quoted";
      booking = memBooking;
    }

    if (isDbConnected()) {
      booking = await Booking.findOneAndUpdate(
        { id: req.params.id },
        { $set: { quote, status: "quoted" } },
        { new: true }
      ).lean();
    }

    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ detail: "Failed to send quote: " + err.message });
  }
});

// PATCH /api/bookings/:id/status - Update booking status
router.patch("/:id/status", requireRole("couple", "vendor", "admin"), async (req, res) => {
  try {
    const { status } = req.body;
    if (!["confirmed", "declined", "pending", "quoted"].includes(status)) {
      return res.status(400).json({ detail: "Invalid status value." });
    }

    let booking = isDbConnected()
      ? await Booking.findOne({ id: req.params.id }).lean()
      : memoryStore.bookings.find(b => b.id === req.params.id);

    if (!booking) {
      return res.status(404).json({ detail: "Booking inquiry not found." });
    }

    if (req.user.role === "couple" && booking.userId !== req.user.id) {
      return res.status(403).json({ detail: "Forbidden: booking belongs to another couple." });
    }
    if (req.user.role === "vendor") {
      const vendorIds = await getVendorIdsForUser(req.user);
      if (!bookingMatchesVendor(booking, req.user, vendorIds)) {
        return res.status(403).json({ detail: "Forbidden: inquiry belongs to another vendor studio." });
      }
    }

    const memBooking = memoryStore.bookings.find(b => b.id === req.params.id);
    if (memBooking) {
      memBooking.status = status;
      booking = memBooking;
    }

    if (isDbConnected()) {
      booking = await Booking.findOneAndUpdate(
        { id: req.params.id },
        { $set: { status } },
        { new: true }
      ).lean();
    }

    res.json({ success: true, booking });
  } catch (err) {
    res.status(500).json({ detail: "Failed to update booking status: " + err.message });
  }
});

export default router;
