import mongoose from "mongoose";
import {
  User,
  Vendor,
  Wedding,
  Booking,
  Guest,
  Board,
  Review,
  Shagun,
  Photo,
  PlaylistTrack,
  SeatingTable,
  Governance
} from "../models/index.js";
import { memoryStore } from "./store.js";

/** Returns true when Mongoose has an active MongoDB socket connection. */
export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

/**
 * Seeds MongoDB collections with baseline fixtures on first connection
 * without overwriting existing user data.
 */
export async function ensureMongoSeeded() {
  if (!isDbConnected()) return;

  try {
    if ((await User.countDocuments()) === 0) {
      await User.insertMany(
        memoryStore.users.map(u => ({
          id: u.id,
          name: u.name,
          email: u.email,
          password: u.passwordHash,
          role: u.role,
          city: u.city
        }))
      );
    }

    if (memoryStore.vendors?.length) {
      await Vendor.bulkWrite(
        memoryStore.vendors.map((v) => ({
          updateOne: {
            filter: { id: v.id },
            update: { $setOnInsert: v },
            upsert: true
          }
        })),
        { ordered: false }
      );
    }

    if ((await Wedding.countDocuments()) === 0) {
      const coupleWedding = memoryStore.weddings["u_couple"];
      if (coupleWedding) await Wedding.create(coupleWedding);
    }

    if ((await Guest.countDocuments()) === 0) {
      await Guest.insertMany(memoryStore.guests);
    }

    if ((await Booking.countDocuments()) === 0) {
      await Booking.insertMany(memoryStore.bookings);
    }

    if ((await Board.countDocuments()) === 0) {
      await Board.insertMany(Object.values(memoryStore.boards));
    }

    if ((await Review.countDocuments()) === 0 && memoryStore.reviews?.length) {
      await Review.insertMany(memoryStore.reviews);
    }

    if ((await Shagun.countDocuments()) === 0 && memoryStore.shagun?.length) {
      await Shagun.insertMany(memoryStore.shagun);
    }

    if ((await Photo.countDocuments()) === 0 && memoryStore.photos?.length) {
      await Photo.insertMany(memoryStore.photos);
    }

    if ((await PlaylistTrack.countDocuments()) === 0 && memoryStore.playlist?.length) {
      await PlaylistTrack.insertMany(memoryStore.playlist);
    }

    if ((await SeatingTable.countDocuments()) === 0 && memoryStore.tables?.length) {
      await SeatingTable.insertMany(memoryStore.tables);
    }

    if ((await Governance.countDocuments()) === 0 && memoryStore.governance) {
      await Governance.create({ key: "singleton", ...memoryStore.governance });
    }

    console.log("✨ [MongoDB] Verified collections and seeded any empty baseline tables.");
  } catch (err) {
    console.warn("⚠️ [MongoDB Seed] Continuing with in-memory safety fallback:", err.message);
  }
}
