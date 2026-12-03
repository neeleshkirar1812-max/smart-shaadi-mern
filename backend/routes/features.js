import express from "express";
import { v4 as uuidv4 } from "uuid";
import { memoryStore } from "../data/store.js";
import { Shagun, Photo, PlaylistTrack, SeatingTable } from "../models/index.js";
import { isDbConnected } from "../data/dbHelper.js";

const router = express.Router();

/* ==========================================================================
   1. DIGITAL SHAGUN ROUTES (/api/shagun)
   ========================================================================== */
router.get("/shagun", async (req, res) => {
  try {
    const list = isDbConnected()
      ? await Shagun.find().sort({ timestamp: -1 }).lean()
      : (memoryStore.shagun || []);
    const totalAmount = list.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    res.json({
      shagunList: list,
      totalCollected: totalAmount,
      totalBlessings: list.length,
      upiId: "ananya.kabir@oksbi",
      qrCodeUrl: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=ananya.kabir@oksbi&pn=Ananya%20Kabir%20Wedding%20Shagun&cu=INR"
    });
  } catch (err) {
    res.status(500).json({ detail: "Failed to fetch shagun ledger: " + err.message });
  }
});

router.post("/shagun", async (req, res) => {
  try {
    const { guestName, amount, blessing } = req.body;
    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ detail: "Valid Shagun amount is required." });
    }

    const newShagun = {
      id: "sh_" + uuidv4().slice(0, 6),
      guestName: guestName || "Well Wisher",
      amount: Number(amount),
      blessing: blessing || "Sada Sukhi Raho! Heartiest congratulations and blessings.",
      timestamp: new Date().toISOString(),
      upiRef: "UPI/" + Math.floor(100000 + Math.random() * 900000) + "/SH"
    };

    memoryStore.shagun.unshift(newShagun);
    if (isDbConnected()) {
      await Shagun.create(newShagun);
    }

    res.status(201).json(newShagun);
  } catch (err) {
    res.status(500).json({ detail: "Failed to save shagun: " + err.message });
  }
});

/* ==========================================================================
   2. LIVE PHOTO DROP ROUTES (/api/photos)
   ========================================================================== */
router.get("/photos", async (req, res) => {
  try {
    const photos = isDbConnected()
      ? await Photo.find().sort({ timestamp: -1 }).lean()
      : (memoryStore.photos || []);

    res.json({
      photos,
      uploadQrUrl: "https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=https://smartshaadi.com/photo-drop/royal-wedding-2026",
      totalPhotos: photos.length
    });
  } catch (err) {
    res.status(500).json({ detail: "Failed to load photo drop wall: " + err.message });
  }
});

router.post("/photos", async (req, res) => {
  try {
    const { guestName, caption, imageUrl, faceTag = "Candid Moments", aiTaggedFaces } = req.body;
    const normalizedTags = Array.isArray(aiTaggedFaces) && aiTaggedFaces.length
      ? aiTaggedFaces
      : [faceTag, "Verified Guest"];

    const newPhoto = {
      id: "p_" + uuidv4().slice(0, 6),
      guestName: guestName || "Guest",
      caption: caption || "Candid royal moment! ✨",
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80",
      faceTag,
      aiTaggedFaces: normalizedTags,
      likes: 1,
      timestamp: new Date().toISOString()
    };

    memoryStore.photos.unshift(newPhoto);
    if (isDbConnected()) {
      await Photo.create(newPhoto);
    }

    res.status(201).json(newPhoto);
  } catch (err) {
    res.status(500).json({ detail: "Failed to upload photo: " + err.message });
  }
});

router.patch("/photos/:id/like", async (req, res) => {
  try {
    let photo = memoryStore.photos.find(p => p.id === req.params.id);
    if (photo) {
      photo.likes = (photo.likes || 0) + 1;
    }

    if (isDbConnected()) {
      const dbPhoto = await Photo.findOneAndUpdate(
        { id: req.params.id },
        { $inc: { likes: 1 } },
        { new: true }
      ).lean();
      if (dbPhoto) photo = dbPhoto;
    }

    if (!photo) return res.status(404).json({ detail: "Photo not found" });
    res.json(photo);
  } catch (err) {
    res.status(500).json({ detail: "Failed to like photo: " + err.message });
  }
});

/* ==========================================================================
   3. SANGEET & DJ PLAYLIST ROUTES (/api/playlist)
   ========================================================================== */
router.get("/playlist", async (req, res) => {
  try {
    const list = isDbConnected()
      ? await PlaylistTrack.find().sort({ votes: -1 }).lean()
      : [...(memoryStore.playlist || [])].sort((a, b) => (b.votes || 0) - (a.votes || 0));
    res.json(list);
  } catch (err) {
    res.status(500).json({ detail: "Failed to load playlist: " + err.message });
  }
});

router.post("/playlist", async (req, res) => {
  try {
    const { title, artist, category = "Sangeet", requestedBy = "Family Member" } = req.body;
    if (!title) return res.status(400).json({ detail: "Song title is required." });

    const newTrack = {
      id: "pl_" + uuidv4().slice(0, 6),
      title,
      artist: artist || "Bollywood / Punjabi Hit",
      category,
      votes: 1,
      requestedBy
    };

    memoryStore.playlist.push(newTrack);
    if (isDbConnected()) {
      await PlaylistTrack.create(newTrack);
    }

    res.status(201).json(newTrack);
  } catch (err) {
    res.status(500).json({ detail: "Failed to add song: " + err.message });
  }
});

router.patch("/playlist/:id/vote", async (req, res) => {
  try {
    let track = memoryStore.playlist.find(t => t.id === req.params.id);
    if (track) {
      track.votes = (track.votes || 0) + 1;
    }

    if (isDbConnected()) {
      const dbTrack = await PlaylistTrack.findOneAndUpdate(
        { id: req.params.id },
        { $inc: { votes: 1 } },
        { new: true }
      ).lean();
      if (dbTrack) track = dbTrack;
    }

    if (!track) return res.status(404).json({ detail: "Track not found" });
    res.json(track);
  } catch (err) {
    res.status(500).json({ detail: "Failed to vote song: " + err.message });
  }
});

/* ==========================================================================
   4. SEATING & TABLE PLANNER ROUTES (/api/tables)
   ========================================================================== */
router.get("/tables", async (req, res) => {
  try {
    const tables = isDbConnected()
      ? await SeatingTable.find().lean()
      : (memoryStore.tables || []);
    res.json(tables);
  } catch (err) {
    res.status(500).json({ detail: "Failed to load tables: " + err.message });
  }
});

router.post("/tables", async (req, res) => {
  try {
    const { name, capacity = 8, zone = "Main Pavilion" } = req.body;
    if (!name) return res.status(400).json({ detail: "Table name is required." });

    const newTable = {
      id: "tbl_" + uuidv4().slice(0, 6),
      name,
      capacity: Number(capacity),
      zone,
      guests: []
    };

    memoryStore.tables.push(newTable);
    if (isDbConnected()) {
      await SeatingTable.create(newTable);
    }

    res.status(201).json(newTable);
  } catch (err) {
    res.status(500).json({ detail: "Failed to add table: " + err.message });
  }
});

router.post("/tables/:id/assign", async (req, res) => {
  try {
    const { guestName } = req.body;
    if (!guestName) return res.status(400).json({ detail: "Guest name is required." });

    let table = memoryStore.tables.find(t => t.id === req.params.id);
    if (table && !table.guests.includes(guestName)) {
      table.guests.push(guestName);
    }

    if (isDbConnected()) {
      const dbTable = await SeatingTable.findOneAndUpdate(
        { id: req.params.id },
        { $addToSet: { guests: guestName } },
        { new: true }
      ).lean();
      if (dbTable) table = dbTable;
    }

    if (!table) return res.status(404).json({ detail: "Table not found" });
    res.json(table);
  } catch (err) {
    res.status(500).json({ detail: "Failed to assign seat: " + err.message });
  }
});

router.delete("/tables/:id/unassign", async (req, res) => {
  try {
    const { guestName } = req.body;
    let table = memoryStore.tables.find(t => t.id === req.params.id);
    if (table) {
      table.guests = table.guests.filter(g => g !== guestName);
    }

    if (isDbConnected()) {
      const dbTable = await SeatingTable.findOneAndUpdate(
        { id: req.params.id },
        { $pull: { guests: guestName } },
        { new: true }
      ).lean();
      if (dbTable) table = dbTable;
    }

    if (!table) return res.status(404).json({ detail: "Table not found" });
    res.json(table);
  } catch (err) {
    res.status(500).json({ detail: "Failed to unassign guest: " + err.message });
  }
});

export default router;
