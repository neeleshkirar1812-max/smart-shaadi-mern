import mongoose from "mongoose";

/* -------------------------------------------------------------
 * 1. USER SCHEMA & MODEL
 * ----------------------------------------------------------- */
export const UserSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ["couple", "vendor", "admin"], 
    default: "couple" 
  },
  phone: { type: String, default: "" },
  city: { type: String, default: "Udaipur" },
  createdAt: { type: Date, default: Date.now }
});

/* -------------------------------------------------------------
 * 2. VENDOR & PALACE SCHEMA & MODEL
 * ----------------------------------------------------------- */
export const BanquetSpecsSchema = new mongoose.Schema({
  indoorSqFt: { type: String, default: "14,500 sq.ft (Grand Ballroom)" },
  outdoorSqFt: { type: String, default: "32,000 sq.ft (Floating Lawns)" },
  minGuests: { type: Number, default: 150 },
  maxGuests: { type: Number, default: 1200 },
  floatingLawns: { type: Boolean, default: true },
  parkingCapacity: { type: String, default: "250 Valet Bays" },
  roomsCount: { type: String, default: "80 Luxury Suites" }
}, { _id: false });

export const VendorSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  name: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true
  },
  venueType: { type: String, default: "" },
  type: { type: String, default: "" },
  faith: { type: String, default: "All Traditions" },
  city: { type: String, required: true },
  locality: { type: String, default: "" },
  price: { type: String, required: true },
  priceUnit: { type: String, default: "day rental" },
  unit: { type: String, default: "day rental" },
  vegPlatePrice: { type: String, default: "₹4,800" },
  nonVegPlatePrice: { type: String, default: "₹5,800" },
  capacity: { type: String, default: "" },
  rating: { type: Number, default: 4.9, min: 1, max: 5 },
  reviewsCount: { type: Number, default: 12 },
  description: { type: String, required: true },
  image: { type: String, required: true },
  coverImage: { type: String, default: "" },
  imageReel: [{ type: String }],
  verified: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  tag: { type: String, default: "" },
  approval_status: { 
    type: String, 
    enum: ["approved", "pending", "rejected"], 
    default: "approved" 
  },
  spaces: [{ type: String }],
  services: [{ type: String }],
  banquetSpecs: { type: BanquetSpecsSchema, default: () => ({}) },
  faithTags: [{ type: String }],
  tags: [{ type: String }],
  contact: { type: String, default: "+91 94140 88990" },
  phone: { type: String, default: "919414088990" },
  experience: { type: String, default: "15+ Years" },
  eventsDone: { type: Number, default: 250 },
  userId: { type: String, default: null },
  createdAt: { type: Date, default: Date.now }
}, { strict: false });

/* -------------------------------------------------------------
 * 3. WEDDING TASK & SCHEDULE SCHEMAS
 * ----------------------------------------------------------- */
export const WeddingTaskSchema = new mongoose.Schema({
  id: { type: String, required: true },
  text: { type: String, required: true },
  done: { type: Boolean, default: false },
  category: { type: String, default: "Ritual" },
  dueDate: { type: String, default: "" }
}, { _id: false });

export const ScheduleEventSchema = new mongoose.Schema({
  id: { type: String, required: true },
  event: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, default: "11:00 AM" },
  location: { type: String, default: "Courtyard Lawn" },
  dressCode: { type: String, default: "Pastel Royal" }
}, { _id: false });

export const WeddingSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  coupleName: { type: String, default: "Ananya & Kabir" },
  weddingDate: { type: String, default: "2026-11-28" },
  city: { type: String, default: "Udaipur, Rajasthan" },
  budget: { type: Number, default: 25000000 },
  spent: { type: Number, default: 1280000 },
  guestCount: { type: Number, default: 350 },
  faith: { type: String, default: "Hindu Vivah" },
  tasks: [WeddingTaskSchema],
  schedule: [ScheduleEventSchema],
  expenses: { type: Array, default: [] },
  createdAt: { type: Date, default: Date.now }
}, { strict: false });

/* -------------------------------------------------------------
 * 4. BOOKING & ESCROW SCHEMA & MODEL
 * ----------------------------------------------------------- */
export const QuoteSubSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  message: { type: String, default: "Formal quotation for palace celebration." },
  validUntil: { type: String, default: "" },
  submittedAt: { type: Date, default: Date.now }
}, { _id: false });

export const BookingSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  userId: { type: String, required: true },
  coupleName: { type: String, default: "Ananya & Kabir" },
  vendorId: { type: String, required: true },
  vendorName: { type: String, required: true },
  eventDate: { type: String, required: true },
  eventType: { type: String, default: "Full 3-Day Wedding Package" },
  budget: { type: String, default: "₹8,50,000" },
  notes: { type: String, default: "" },
  status: { 
    type: String, 
    enum: ["pending", "quoted", "confirmed", "declined"], 
    default: "pending" 
  },
  quote: { type: QuoteSubSchema, default: null },
  escrowWireRef: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});

/* -------------------------------------------------------------
 * 5. GUEST & SEATING SCHEMA & MODEL
 * ----------------------------------------------------------- */
export const GuestSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  userId: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  phone: { type: String, default: "" },
  email: { type: String, default: "" },
  group: { type: String, default: "Bride Side" },
  side: { 
    type: String, 
    default: "Ladkiwale (Bride's Clan)" 
  },
  relation: { type: String, default: "Family Relative" },
  rsvpStatus: { 
    type: String, 
    enum: ["Confirmed", "Pending", "Declined"], 
    default: "Pending" 
  },
  diet: { type: String, default: "Vegetarian" },
  dietary: { 
    type: String, 
    default: "Pure Jain Chauvihar" 
  },
  plusOnes: { type: Number, default: 0 },
  attendeesCount: { type: Number, default: 2 },
  tableId: { type: String, default: null },
  tableName: { type: String, default: "Unassigned" },
  hotelRoomAssigned: { type: String, default: "TBD" },
  notes: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
}, { strict: false });

/* -------------------------------------------------------------
 * 6. COLLABORATION BOARD SCHEMA
 * ----------------------------------------------------------- */
export const BoardSchema = new mongoose.Schema({
  token: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  ownerId: { type: String, required: true },
  coupleName: { type: String, default: "Ananya & Kabir" },
  city: { type: String, default: "Udaipur" },
  weddingDate: { type: String, default: "2026-11-28" },
  members: [{ email: String, role: String, joinedAt: { type: Date, default: Date.now } }],
  notes: [{ id: String, text: String, author: String, createdAt: { type: Date, default: Date.now } }]
});

/* -------------------------------------------------------------
 * 7. GUEST INTERACTIVE & COMMUNITY SCHEMAS
 * ----------------------------------------------------------- */
export const ReviewSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  vendorName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, default: "" },
  reviewText: { type: String, required: true },
  stickers: [{ type: String }],
  weddingDate: { type: String, default: "" },
  amountSpent: { type: String, default: "" },
  authorName: { type: String, default: "Verified Couple" },
  createdAt: { type: Date, default: Date.now }
});

export const LeadSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  type: { type: String, enum: ["genie", "inhouse", "newsletter"], default: "genie" },
  name: { type: String, default: "" },
  phone: { type: String, default: "" },
  email: { type: String, default: "" },
  city: { type: String, default: "Delhi NCR" },
  weddingDate: { type: String, default: "" },
  budget: { type: String, default: "" },
  serviceType: { type: String, default: "" },
  services: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

export const ShagunSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  guestName: { type: String, required: true },
  amount: { type: Number, required: true },
  blessing: { type: String, default: "" },
  timestamp: { type: String, default: () => new Date().toISOString() },
  upiRef: { type: String, default: "" }
});

export const PhotoSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  guestName: { type: String, required: true },
  caption: { type: String, default: "" },
  imageUrl: { type: String, required: true },
  faceTag: { type: String, default: "Candid Moments" },
  aiTaggedFaces: [{ type: String }],
  likes: { type: Number, default: 1 },
  timestamp: { type: String, default: () => new Date().toISOString() }
});

export const PlaylistTrackSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  title: { type: String, required: true },
  artist: { type: String, default: "Bollywood Hit" },
  category: { type: String, default: "Sangeet" },
  votes: { type: Number, default: 1 },
  requestedBy: { type: String, default: "Family Member" }
});

export const SeatingTableSchema = new mongoose.Schema({
  id: { type: String, unique: true, required: true },
  name: { type: String, required: true },
  capacity: { type: Number, default: 8 },
  zone: { type: String, default: "Main Pavilion" },
  guests: [{ type: String }]
});

export const GovernanceSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: "singleton" },
  telemetry: { type: mongoose.Schema.Types.Mixed, default: {} },
  kycQueue: { type: Array, default: [] },
  escrowReleases: { type: Array, default: [] },
  shubhMuhuratCalendar: { type: Array, default: [] }
});

// Model Exports
export const User = mongoose.models.User || mongoose.model("User", UserSchema);
export const Vendor = mongoose.models.Vendor || mongoose.model("Vendor", VendorSchema);
export const Wedding = mongoose.models.Wedding || mongoose.model("Wedding", WeddingSchema);
export const Booking = mongoose.models.Booking || mongoose.model("Booking", BookingSchema);
export const Guest = mongoose.models.Guest || mongoose.model("Guest", GuestSchema);
export const Board = mongoose.models.Board || mongoose.model("Board", BoardSchema);
export const Review = mongoose.models.Review || mongoose.model("Review", ReviewSchema);
export const Lead = mongoose.models.Lead || mongoose.model("Lead", LeadSchema);
export const Shagun = mongoose.models.Shagun || mongoose.model("Shagun", ShagunSchema);
export const Photo = mongoose.models.Photo || mongoose.model("Photo", PhotoSchema);
export const PlaylistTrack = mongoose.models.PlaylistTrack || mongoose.model("PlaylistTrack", PlaylistTrackSchema);
export const SeatingTable = mongoose.models.SeatingTable || mongoose.model("SeatingTable", SeatingTableSchema);
export const Governance = mongoose.models.Governance || mongoose.model("Governance", GovernanceSchema);
