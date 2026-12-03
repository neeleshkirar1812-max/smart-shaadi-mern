import express from "express";
import { v4 as uuidv4 } from "uuid";
import { memoryStore } from "../data/store.js";
import { Guest } from "../models/index.js";
import { isDbConnected } from "../data/dbHelper.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

function buildGuestPayload(body, userId = "u_couple", defaultStatus = "Pending") {
  const {
    name,
    phone = "",
    email = "",
    side,
    group,
    relation = "Family Relative",
    diet,
    dietary,
    mealPreference,
    rsvpStatus = defaultStatus,
    attendeesCount,
    plusOnes,
    hotelRoomAssigned = "TBD",
    tableName = "Unassigned",
    notes = ""
  } = body;

  const resolvedCount =
    attendeesCount !== undefined
      ? Math.max(0, Number(attendeesCount))
      : 1 + (Number(plusOnes) || 0);
  const resolvedPlusOnes =
    typeof plusOnes === "number" ? plusOnes : Math.max(0, resolvedCount - 1);
  const resolvedSide = side || group || "Bride Side";
  const resolvedDiet = dietary || mealPreference || diet || "Vegetarian";

  return {
    id: "g_" + uuidv4().slice(0, 6),
    userId,
    name: name.trim(),
    phone,
    email,
    group: resolvedSide,
    side: resolvedSide,
    relation,
    rsvpStatus,
    diet: resolvedDiet,
    dietary: resolvedDiet,
    plusOnes: resolvedPlusOnes,
    attendeesCount: resolvedCount,
    tableName,
    hotelRoomAssigned,
    notes
  };
}

// POST /api/guests/rsvp - Public RSVP form submission from live wedding website
router.post("/rsvp", async (req, res) => {
  try {
    if (!req.body?.name?.trim()) {
      return res.status(400).json({ detail: "Guest name is required." });
    }

    const targetWeddingUserId = req.body.userId || "u_couple";
    const newGuest = buildGuestPayload(req.body, targetWeddingUserId, "Confirmed");

    memoryStore.guests.unshift(newGuest);
    if (isDbConnected()) {
      await Guest.create(newGuest);
    }

    res.status(201).json(newGuest);
  } catch (err) {
    res.status(500).json({ detail: "Failed to record RSVP: " + err.message });
  }
});

// Protect full guest list management routes
router.use(authenticateToken);
router.use(requireRole("couple", "admin"));

// GET /api/guests
router.get("/", async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { userId: req.user.id };
    const guests = isDbConnected()
      ? await Guest.find(query).sort({ createdAt: -1 }).lean()
      : memoryStore.guests.filter(g => req.user.role === "admin" || !g.userId || g.userId === req.user.id);

    const total = guests.length;
    const confirmed = guests.filter(g => g.rsvpStatus === "Confirmed").length;
    const pending = guests.filter(g => g.rsvpStatus === "Pending").length;
    const declined = guests.filter(g => g.rsvpStatus === "Declined").length;
    const totalAttendees = guests
      .filter(g => g.rsvpStatus === "Confirmed")
      .reduce((sum, g) => sum + Number(g.attendeesCount ?? (1 + (g.plusOnes || 0))), 0);

    res.json({
      guests,
      stats: {
        total,
        confirmed,
        pending,
        declined,
        totalAttendees,
        rsvpPercent: total ? Math.round((confirmed / total) * 100) : 0
      }
    });
  } catch (err) {
    res.status(500).json({ detail: "Failed to load guests: " + err.message });
  }
});

// POST /api/guests
router.post("/", async (req, res) => {
  try {
    if (!req.body?.name?.trim()) {
      return res.status(400).json({ detail: "Guest name is required." });
    }

    const newGuest = buildGuestPayload(req.body, req.user.id, "Pending");
    memoryStore.guests.unshift(newGuest);
    if (isDbConnected()) {
      await Guest.create(newGuest);
    }

    res.status(201).json(newGuest);
  } catch (err) {
    res.status(500).json({ detail: "Failed to add guest: " + err.message });
  }
});

// PATCH /api/guests/:id
router.patch("/:id", async (req, res) => {
  try {
    const updates = {};
    const fields = [
      "rsvpStatus",
      "diet",
      "dietary",
      "hotelRoomAssigned",
      "plusOnes",
      "attendeesCount",
      "group",
      "side",
      "relation",
      "tableName",
      "notes"
    ];
    for (const f of fields) {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    }
    if (updates.diet && !updates.dietary) updates.dietary = updates.diet;
    if (updates.dietary && !updates.diet) updates.diet = updates.dietary;
    if (updates.group && !updates.side) updates.side = updates.group;
    if (updates.side && !updates.group) updates.group = updates.side;

    let guest = memoryStore.guests.find(g => g.id === req.params.id);
    if (guest && req.user.role !== "admin" && guest.userId && guest.userId !== req.user.id) {
      return res.status(403).json({ detail: "Forbidden: cannot modify another couple's guest." });
    }
    if (guest) Object.assign(guest, updates);

    if (isDbConnected()) {
      const filter = req.user.role === "admin" ? { id: req.params.id } : { id: req.params.id, userId: req.user.id };
      const dbGuest = await Guest.findOneAndUpdate(filter, { $set: updates }, { new: true }).lean();
      if (dbGuest) guest = dbGuest;
    }

    if (!guest) {
      return res.status(404).json({ detail: "Guest not found." });
    }

    res.json(guest);
  } catch (err) {
    res.status(500).json({ detail: "Failed to update guest: " + err.message });
  }
});

// DELETE /api/guests/:id
router.delete("/:id", async (req, res) => {
  try {
    const existing = memoryStore.guests.find(g => g.id === req.params.id);
    if (existing && req.user.role !== "admin" && existing.userId && existing.userId !== req.user.id) {
      return res.status(403).json({ detail: "Forbidden: cannot remove another couple's guest." });
    }

    memoryStore.guests = memoryStore.guests.filter(g => g.id !== req.params.id);
    if (isDbConnected()) {
      const filter = req.user.role === "admin" ? { id: req.params.id } : { id: req.params.id, userId: req.user.id };
      await Guest.deleteOne(filter);
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ detail: "Failed to remove guest: " + err.message });
  }
});

// POST /api/guests/whatsapp-invite - Multi-faith WhatsApp Invitation Generator
router.post("/whatsapp-invite", (req, res) => {
  const {
    guestName,
    coupleName = "Ananya & Kabir",
    date = "26th - 28th November 2026",
    venue = "Riwaaz Heritage Courtyard, Lake Pichola, Udaipur",
    faith = "Hindu"
  } = req.body;

  let message = "";

  if (faith === "Muslim") {
    message = `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\n\nDear ${guestName || "Family & Friends"},\n\nIn the Name of Allah, the Most Beneficent, the Most Merciful.\n\nWith immense joy and gratitude, our families cordially invite you to grace the blessed Nikah and Walima banquet of:\n\n✨ ${coupleName} ✨\n\n📅 Date: ${date}\n📍 Venue: ${venue}\n\nKindly confirm your presence (RSVP) and dietary requirements to assist with arrangements.\n\nWarm regards & Dua,\nThe Families`;
  } else if (faith === "Sikh") {
    message = `ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥\n\nRespected ${guestName || "Family & Friends"},\n\nWith the blessings of Waheguru Ji, you are cordially invited to attend the auspicious Anand Karaj (Holy Laavan) celebration of:\n\n☬ ${coupleName} ☬\n\n📅 Date: ${date}\n📍 Gurudwara & Venue: ${venue}\n\nPlease join us for Kirtan, Anand Karaj, and Guru Ka Langar.\nKindly confirm your RSVP.\n\nWarm regards,\nThe Families`;
  } else if (faith === "Christian") {
    message = `✝ "What God has joined together, let no one separate." (Mark 10:9) ✝\n\nDear ${guestName || "Family & Friends"},\n\nWith hearts full of thanksgiving to our Lord, we invite you to witness the Holy Matrimony & Nuptial Blessing of:\n\n💍 ${coupleName} 💍\n\n📅 Date: ${date}\n📍 Church & Reception: ${venue}\n\nKindly RSVP with your dietary preferences.\n\nWith love and blessings,\nThe Families`;
  } else if (faith === "Jain") {
    message = `॥ ॐ अर्हम् ॥\n\nआदरणीय ${guestName || "सादर जय जिनेंद्र"},\n\nप्रभु महावीर के पावन आशीर्वाद से ${coupleName} के शुभ विवाह लग्न उत्सव में आपकी गरिमामयी उपस्थिति सादर प्रार्थनीय है।\n\n📅 तिथि: ${date}\n📍 स्थान: ${venue}\n(शुद्ध चौविहार जैन आहार व्यवस्था)\n\nकृपया अपनी उपस्थिति (RSVP) की पुष्टि करें।\n\nसप्रेम निमंत्रण,\nपरिवार`;
  } else {
    message = `॥ श्री गणेशाय नमः ॥\n\nआदरणीय ${guestName || "अतिथि"},\n\nपरमपिता के आशीर्वाद से हमारे परिवार में ${coupleName} के शुभ विवाह एवं सात फेरे उत्सव में आपकी गरिमामयी उपस्थिति सादर प्रार्थनीय है।\n\n📅 तिथि: ${date}\n📍 स्थान: ${venue}\n\nकृपया अपनी उपस्थिति (RSVP) की पुष्टि करें।\n\nसप्रेम निमंत्रण,\nशर्मा एवं मेहता परिवार`;
  }

  const encodedUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
  res.json({ message, whatsappUrl: encodedUrl, faith });
});

export default router;
