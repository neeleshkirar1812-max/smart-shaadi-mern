import express from "express";
import { v4 as uuidv4 } from "uuid";
import { memoryStore } from "../data/store.js";
import { Board } from "../models/index.js";
import { isDbConnected } from "../data/dbHelper.js";

const router = express.Router();

// POST /api/boards - Create a new shared wedding board
router.post("/", async (req, res) => {
  try {
    const {
      title = "Our Royal Wedding Board",
      coupleName = "Ananya & Kabir",
      city = "Udaipur",
      weddingDate = "2026-11-28"
    } = req.body;
    const token = "board_" + uuidv4().slice(0, 10);

    const newBoard = {
      token,
      title,
      ownerId: req.user?.id || "u_couple",
      coupleName,
      city,
      weddingDate,
      members: [
        { email: "host@smartshaadi.com", role: "Organizer", joinedAt: new Date().toISOString() }
      ],
      notes: [
        {
          id: "n1",
          text: "Welcome to our shared wedding circle board! Family members can view and discuss planning updates here.",
          author: "SmartShaadi Bot",
          createdAt: new Date().toISOString()
        }
      ]
    };

    memoryStore.boards[token] = newBoard;
    if (isDbConnected()) {
      await Board.create(newBoard);
    }

    res.status(201).json(newBoard);
  } catch (err) {
    res.status(500).json({ detail: "Failed to create board: " + err.message });
  }
});

// GET /api/boards/:token - Fetch shared board details
router.get("/:token", async (req, res) => {
  try {
    let board = isDbConnected()
      ? await Board.findOne({ token: req.params.token }).lean()
      : null;

    if (!board) {
      board = memoryStore.boards[req.params.token];
    }

    if (!board) {
      if (isDbConnected()) {
        board = await Board.findOne({ token: "royal-wedding-2026" }).lean();
      }
      board = board || memoryStore.boards["royal-wedding-2026"] || {
        token: req.params.token,
        title: "Royal Wedding Family Board",
        coupleName: "Ananya & Kabir",
        weddingDate: "2026-11-28",
        members: [],
        notes: []
      };
    }

    res.json(board);
  } catch (err) {
    res.status(500).json({ detail: "Failed to load board: " + err.message });
  }
});

// POST /api/boards/:token/members - Invite family member
router.post("/:token/members", async (req, res) => {
  try {
    const { email, role = "Family Member" } = req.body;
    if (!email) {
      return res.status(400).json({ detail: "Email is required to invite family." });
    }

    const member = {
      email,
      role,
      joinedAt: new Date().toISOString()
    };

    const targetToken = memoryStore.boards[req.params.token] ? req.params.token : "royal-wedding-2026";
    if (memoryStore.boards[targetToken]) {
      memoryStore.boards[targetToken].members.push(member);
    }

    if (isDbConnected()) {
      const dbBoard =
        (await Board.findOne({ token: req.params.token })) ||
        (await Board.findOne({ token: "royal-wedding-2026" }));
      if (dbBoard) {
        dbBoard.members.push(member);
        await dbBoard.save();
        return res.json({ success: true, members: dbBoard.members });
      }
    }

    const memBoard = memoryStore.boards[targetToken];
    if (!memBoard) {
      return res.status(404).json({ detail: "Board not found." });
    }

    res.json({ success: true, members: memBoard.members });
  } catch (err) {
    res.status(500).json({ detail: "Failed to invite member: " + err.message });
  }
});

// POST /api/boards/:token/notes - Add note
router.post("/:token/notes", async (req, res) => {
  try {
    const { text, author = "Family" } = req.body;
    if (!text) {
      return res.status(400).json({ detail: "Note text is required." });
    }

    const note = {
      id: "n_" + uuidv4().slice(0, 6),
      text,
      author,
      createdAt: new Date().toISOString()
    };

    const targetToken = memoryStore.boards[req.params.token] ? req.params.token : "royal-wedding-2026";
    if (memoryStore.boards[targetToken]) {
      memoryStore.boards[targetToken].notes.push(note);
    }

    if (isDbConnected()) {
      const dbBoard =
        (await Board.findOne({ token: req.params.token })) ||
        (await Board.findOne({ token: "royal-wedding-2026" }));
      if (dbBoard) {
        dbBoard.notes.push(note);
        await dbBoard.save();
        return res.status(201).json(note);
      }
    }

    if (!memoryStore.boards[targetToken]) {
      return res.status(404).json({ detail: "Board not found." });
    }

    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ detail: "Failed to add note: " + err.message });
  }
});

export default router;
