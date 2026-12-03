import express from "express";
import { memoryStore } from "../data/store.js";
import { Governance } from "../models/index.js";
import { isDbConnected } from "../data/dbHelper.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

async function loadGovernanceDoc() {
  if (isDbConnected()) {
    let doc = await Governance.findOne({ key: "singleton" });
    if (!doc) {
      doc = await Governance.create({ key: "singleton", ...memoryStore.governance });
    }
    return { doc, isMongo: true };
  }
  return { doc: memoryStore.governance, isMongo: false };
}

// GET /api/admin/governance - Admin-only platform telemetry, KYC queue & escrow vault
router.get("/governance", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const { doc, isMongo } = await loadGovernanceDoc();
    res.json(isMongo ? doc.toObject() : doc);
  } catch (err) {
    res.status(500).json({ detail: "Failed to load governance telemetry: " + err.message });
  }
});

// GET /api/admin/disbursements - Vendor & Admin HDFC Escrow Wire Tracker
router.get("/disbursements", authenticateToken, requireRole("vendor", "admin"), async (req, res) => {
  try {
    const { doc } = await loadGovernanceDoc();
    res.json({ disbursements: doc.escrowReleases || [] });
  } catch (err) {
    res.status(500).json({ detail: "Failed to load disbursements: " + err.message });
  }
});

// POST /api/admin/escrow/:id/release - Dual-signatory admin escrow release
router.post("/escrow/:id/release", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const { doc, isMongo } = await loadGovernanceDoc();
    const list = doc.escrowReleases || [];
    const idx = list.findIndex(e => e.id === req.params.id);

    if (idx === -1) {
      return res.status(404).json({ detail: "Escrow milestone not found." });
    }

    const updatedItem = {
      ...list[idx],
      status: "Disbursed via HDFC Wire",
      disbursementDate: new Date().toISOString().slice(0, 10),
      signatory2_AdminApproval: {
        signed: true,
        signerName: `${req.user.name || "Chief Escrow Auditor"} (SmartShaadi.com)`,
        timestamp: new Date().toISOString()
      }
    };

    list[idx] = updatedItem;
    memoryStore.governance.escrowReleases = [...list];

    if (isMongo) {
      doc.escrowReleases = list;
      doc.markModified("escrowReleases");
      await doc.save();
    }

    res.json({ success: true, escrow: updatedItem, governance: isMongo ? doc.toObject() : doc });
  } catch (err) {
    res.status(500).json({ detail: "Escrow release failed: " + err.message });
  }
});

// POST /api/admin/kyc/:id/approve - Admin KYC dossier verification
router.post("/kyc/:id/approve", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const { doc, isMongo } = await loadGovernanceDoc();
    const queue = doc.kycQueue || [];
    const idx = queue.findIndex(k => k.id === req.params.id);

    if (idx === -1) {
      return res.status(404).json({ detail: "KYC dossier not found." });
    }

    const updatedKyc = {
      ...queue[idx],
      status: "Approved"
    };
    queue[idx] = updatedKyc;

    const pendingCount = queue.filter(k => k.status !== "Approved").length;
    if (doc.telemetry) {
      doc.telemetry = { ...doc.telemetry, kycQueueCount: pendingCount };
    }
    memoryStore.governance.kycQueue = [...queue];
    memoryStore.governance.telemetry.kycQueueCount = pendingCount;

    if (isMongo) {
      doc.kycQueue = queue;
      doc.markModified("kycQueue");
      doc.markModified("telemetry");
      await doc.save();
    }

    res.json({ success: true, kyc: updatedKyc, governance: isMongo ? doc.toObject() : doc });
  } catch (err) {
    res.status(500).json({ detail: "KYC approval failed: " + err.message });
  }
});

export default router;
