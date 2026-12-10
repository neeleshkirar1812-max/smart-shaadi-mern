import { seedVendors } from "./seedVendors.js";
import { v4 as uuidv4 } from "uuid";
import bcrypt from "bcryptjs";

// In-Memory store fallback
export const memoryStore = {
  users: [
    {
      id: "u_admin",
      name: "Admin Karan",
      email: "admin@smartshaadi.com",
      passwordHash: bcrypt.hashSync("admin123", 8),
      role: "admin",
      city: "Delhi NCR"
    },
    {
      id: "u_couple",
      name: "Ananya & Kabir",
      email: "couple@smartshaadi.com",
      passwordHash: bcrypt.hashSync("couple123", 8),
      role: "couple",
      city: "Udaipur"
    },
    {
      id: "u_vendor",
      name: "The Wedmoire Studio",
      email: "wedmoire@smartshaadi.com",
      passwordHash: bcrypt.hashSync("vendor123", 8),
      role: "vendor",
      city: "Jaipur"
    }
  ],
  vendors: [...seedVendors],
  weddings: {
    "u_couple": {
      userId: "u_couple",
      coupleName: "Ananya & Kabir",
      weddingDate: "2026-11-28",
      city: "Udaipur, Rajasthan",
      faith: "Hindu Vivah",
      budget: 2500000,
      spent: 1280000,
      guestCount: 350,
      theme: "Royal Rajputana Pastel Romance",
      tasks: [
        { id: "t1", text: "Lock the royal palace venue in Udaipur", done: true, category: "Venue", dueDate: "2026-06-15" },
        { id: "t2", text: "Book Wedmoire photography & cinematic drone team", done: true, category: "Photo", dueDate: "2026-07-01" },
        { id: "t3", text: "Finalize Royal Shahi Dawat 4-meal catering menu", done: true, category: "Catering", dueDate: "2026-08-10" },
        { id: "t4", text: "Finalize Vedic Pandit / Qazi / Priest for solemnization", done: false, category: "Ritual", dueDate: "2026-09-01" },
        { id: "t5", text: "Confirm Floral Mandap / Ceremony stage design", done: false, category: "Decor", dueDate: "2026-09-20" },
        { id: "t6", text: "Send WhatsApp digital invites with multi-faith RSVP links", done: false, category: "Guests", dueDate: "2026-10-05" },
        { id: "t7", text: "Sangeet choreography songs & rehearsals", done: false, category: "Music", dueDate: "2026-10-25" }
      ],
      schedule: [
        { id: "s1", event: "Ganesh Sthapana & Haldi / Manjha", date: "2026-11-26", time: "10:30 AM", location: "Poolside Lawn", dressCode: "Yellow Floral Kurtas & Lehengas" },
        { id: "s2", event: "Grand Royal Sangeet & Qawwali Night", date: "2026-11-26", time: "07:30 PM", location: "Courtyard Ballroom", dressCode: "Glamorous Indo-Western & Tuxedos" },
        { id: "s3", event: "Baraat Procession & Welcome", date: "2026-11-27", time: "05:00 PM", location: "Palace Grand Entry", dressCode: "Regal Sherwanis & Safas" },
        { id: "s4", event: "Sacred Vivah / Nikah / Anand Karaj / Vows", date: "2026-11-27", time: "08:00 PM", location: "Sunset Mandap & Pavilion", dressCode: "Traditional Royal Silks" },
        { id: "s5", event: "Royal Feast & Walima / Reception Banquet", date: "2026-11-28", time: "08:00 PM", location: "Grand Amphitheatre", dressCode: "Formal Elegance" }
      ],
      expenses: [
        { id: "exp-1", name: "Mewar Ballroom & Floating Lawns Rental", category: "Palace Venue", amount: 850000, vendor: "The Leela Palace Udaipur", status: "verified", savingPct: 12 },
        { id: "exp-2", name: "Satvik Royal Thali & Jain Chauvihar Degs", category: "Catering & Banquets", amount: 980000, vendor: "Mahavira Shuddh Jain & Vaishnav Rasoi", status: "verified", savingPct: 8 },
        { id: "exp-3", name: "Vedic Mandap & Jasmine Floral Chandelier", category: "Production & Decor", amount: 480000, vendor: "Altair Floral & Mandap Scenography", status: "verified", savingPct: 15 },
        { id: "exp-4", name: "RED Rigs & Drone Pilot Cinema Package", category: "Photography & Cinema", amount: 375000, vendor: "The Wedmoire Studio & Films", status: "verified", savingPct: 10 }
      ]
    }
  },
  bookings: [
    {
      id: "b1",
      userId: "u_couple",
      coupleName: "Ananya & Kabir",
      vendorId: "v8",
      vendorName: "The Wedmoire Studio & Films",
      eventDate: "2026-11-26 to 2026-11-28",
      eventType: "Full 3-Day Wedding Coverage",
      budget: "₹3,75,000",
      notes: "Need 2 candid photographers + 2 cinematographers + 4K drone setup for Sangeet & Ceremony.",
      status: "quoted",
      quote: {
        amount: 320000,
        message: "Exclusive 3-Day Package: 2 Cinematographers, 2 Candid Photographers, 1 Drone Pilot, 40-page Layflat Royal Album included.",
        validUntil: "2026-11-15",
        submittedAt: new Date().toISOString()
      },
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
    },
    {
      id: "b2",
      userId: "u_couple",
      coupleName: "Rohan & Simran",
      vendorId: "v8",
      vendorName: "The Wedmoire Studio & Films",
      eventDate: "2026-12-12",
      eventType: "Sangeet & Anand Karaj Film Coverage",
      budget: "₹2,40,000",
      notes: "Looking for sunrise Anand Karaj drone coverage and same-day Sangeet edit in Jaipur.",
      status: "pending",
      quote: null,
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
    },
    {
      id: "b3",
      userId: "u_couple",
      coupleName: "Devendra & Priyadarshini",
      vendorId: "v8",
      vendorName: "The Wedmoire Studio & Films",
      eventDate: "2026-12-14",
      eventType: "Royal Rambagh Reception & Baraat",
      budget: "₹4,10,000",
      notes: "Confirmed advance paid via SmartShaadi Escrow; full 6-member crew required.",
      status: "confirmed",
      quote: {
        amount: 410000,
        message: "Confirmed with 6-member RED Cinema & Dual Drone Crew + Italian Coffee Table Album.",
        validUntil: "2026-12-01",
        submittedAt: new Date(Date.now() - 86400000 * 2).toISOString()
      },
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
    }
  ],
  boards: {
    "royal-wedding-2026": {
      token: "royal-wedding-2026",
      title: "Ananya & Kabir's Royal Udaipur Shaadi",
      ownerId: "u_couple",
      coupleName: "Ananya & Kabir",
      city: "Udaipur, Rajasthan",
      weddingDate: "2026-11-28",
      members: [
        { email: "parents@ananyakabir.com", role: "Co-Host (Parents)", joinedAt: new Date().toISOString() },
        { email: "rohit.bestman@gmail.com", role: "Best Man / Logistics", joinedAt: new Date().toISOString() }
      ],
      notes: [
        { id: "n1", text: "Baraat vintage car booked for 4:30 PM sharp at palace gate.", author: "Kabir", createdAt: new Date().toISOString() },
        { id: "n2", text: "Haldi organic phool-patti delivery confirmed by florist.", author: "Ananya", createdAt: new Date().toISOString() }
      ]
    }
  },
  guests: [
    { 
      id: "g1", 
      userId: "u_couple", 
      name: "Rameshwar & Sunita Verma", 
      phone: "+91 98290 11223", 
      side: "Ladkiwale (Bride's Clan)", 
      relation: "Maternal Uncle (Mama Ji)", 
      group: "Bride Side", 
      rsvpStatus: "Confirmed", 
      dietary: "Pure Jain Chauvihar", 
      diet: "Jain", 
      attendeesCount: 4, 
      plusOnes: 3, 
      tableName: "Table 01 - Royal Diwan", 
      hotelRoomAssigned: "Room 204 - Haveli Wing",
      notes: "Requires ground floor seating and Chauvihar dinner before sunset."
    },
    { 
      id: "g2", 
      userId: "u_couple", 
      name: "Col. Vikramjit & Harpreet Singh", 
      phone: "+91 98110 44556", 
      side: "Ladkewale (Groom's Clan)", 
      relation: "Paternal Uncle (Chacha Ji)", 
      group: "Groom Side", 
      rsvpStatus: "Confirmed", 
      dietary: "Global Gourmet", 
      diet: "Non-Vegetarian", 
      attendeesCount: 3, 
      plusOnes: 2, 
      tableName: "Table 02 - Baraat VIPs", 
      hotelRoomAssigned: "Room 302 - Lake View",
      notes: "Leading the Baraat vintage car procession."
    },
    { 
      id: "g3", 
      userId: "u_couple", 
      name: "Dr. Farooq & Parveen Qureshi", 
      phone: "+91 98711 77889", 
      side: "Mutual / Friends", 
      relation: "Family Physician & Mentor", 
      group: "Common Friends", 
      rsvpStatus: "Confirmed", 
      dietary: "Halal Certified", 
      diet: "Non-Vegetarian", 
      attendeesCount: 2, 
      plusOnes: 1, 
      tableName: "Table 03 - Lakeview Terrace", 
      hotelRoomAssigned: "Suite 105 - Maharaja Suite",
      notes: "Arriving for Sangeet Night on 27th Nov."
    },
    { 
      id: "g4", 
      userId: "u_couple", 
      name: "Shailesh & Meena Kothari", 
      phone: "+91 94140 33221", 
      side: "Ladkiwale (Bride's Clan)", 
      relation: "Senior Elder (Nanaji Family)", 
      group: "Bride Side", 
      rsvpStatus: "Confirmed", 
      dietary: "Satvik Vaishnav", 
      diet: "Vegetarian", 
      attendeesCount: 2, 
      plusOnes: 1, 
      tableName: "Table 01 - Royal Diwan", 
      hotelRoomAssigned: "Room 101 - Ground Floor",
      notes: "VIP Aarti thali arranged for welcoming."
    },
    { 
      id: "g5", 
      userId: "u_couple", 
      name: "Capt. Ronald & Evelyn D'Costa", 
      phone: "+91 98200 66554", 
      side: "Ladkewale (Groom's Clan)", 
      relation: "Groom's Godparents", 
      group: "Groom Side", 
      rsvpStatus: "Confirmed", 
      dietary: "Global Gourmet", 
      diet: "Non-Vegetarian", 
      attendeesCount: 2, 
      plusOnes: 1, 
      tableName: "Table 04 - Global Delegates", 
      hotelRoomAssigned: "Room 210 - Palm Court",
      notes: "Flying in from Goa via Mumbai."
    },
    { 
      id: "g6", 
      userId: "u_couple", 
      name: "Aman & Natasha Malhotra", 
      phone: "+91 99100 88776", 
      side: "Mutual / Friends", 
      relation: "College Best Friends (IIM-A)", 
      group: "Common Friends", 
      rsvpStatus: "Confirmed", 
      dietary: "Global Gourmet", 
      diet: "Non-Vegetarian", 
      attendeesCount: 2, 
      plusOnes: 1, 
      tableName: "Table 05 - Sangeet Squad", 
      hotelRoomAssigned: "Room 305 - Lake View",
      notes: "Anchor for Sangeet Dance Face-off!"
    },
    { 
      id: "g7", 
      userId: "u_couple", 
      name: "Justice Hemant & Saroj Joshi", 
      phone: "+91 98280 55443", 
      side: "Ladkiwale (Bride's Clan)", 
      relation: "Grandfather's Brother", 
      group: "Bride Side", 
      rsvpStatus: "Pending", 
      dietary: "Satvik Vaishnav", 
      diet: "Vegetarian", 
      attendeesCount: 2, 
      plusOnes: 1, 
      tableName: "Unassigned", 
      hotelRoomAssigned: "TBD",
      notes: "Flight schedule awaiting confirmation."
    },
    { 
      id: "g8", 
      userId: "u_couple", 
      name: "Zubair & Sana Merchant", 
      phone: "+91 98920 11998", 
      side: "Mutual / Friends", 
      relation: "Business Partner", 
      group: "Common Friends", 
      rsvpStatus: "Declined", 
      dietary: "Halal Certified", 
      diet: "Non-Vegetarian", 
      attendeesCount: 0, 
      plusOnes: 0, 
      tableName: "Unassigned", 
      hotelRoomAssigned: "None",
      notes: "Sent digital shagun ₹11,001 with apologies for travel conflict."
    }
  ],
  reviews: [
    {
      id: "rev-1",
      vendorName: "The Leela Palace Udaipur",
      rating: 5,
      title: "Fairytale Lake Pichola Vivah!",
      reviewText: "The floating mandap deck, Pure Jain Chauvihar catering, and Price Shield lock saved us lakhs with zero hidden charges.",
      stickers: ["#ValueForMoney", "#ProfessionalCrew"],
      weddingDate: "2026-10-18",
      amountSpent: "850000",
      authorName: "Rhea & Aditya",
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
    },
    {
      id: "rev-2",
      vendorName: "Makeup By Jyoti Sing",
      rating: 5,
      title: "Flawless Airbrush Bridal Look",
      reviewText: "Punctual, calm under pressure, and our entire family loved the makeup transitions across Sangeet and Phere.",
      stickers: ["#FlawlessMakeup", "#PunctualArrival", "#LovedByFamily"],
      weddingDate: "2026-09-25",
      amountSpent: "45000",
      authorName: "Meera Kapoor",
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
    }
  ],
  leads: [],
  shagun: [
    { id: "sh1", guestName: "Suresh & Meena Sharma (Mama Ji)", amount: 11000, blessing: "Sada Sukhi Raho! Heartiest congratulations and endless blessings to Ananya & Kabir.", timestamp: new Date(Date.now() - 3600000 * 24).toISOString(), upiRef: "UPI/982901/771" },
    { id: "sh2", guestName: "Tariq & Fatima Khan", amount: 5100, blessing: "Barakallahu lakuma! May Allah bless your union with endless happiness and peace.", timestamp: new Date(Date.now() - 3600000 * 12).toISOString(), upiRef: "UPI/981104/882" },
    { id: "sh3", guestName: "Bhai Harpreet & Simran Singh", amount: 5100, blessing: "Lakh lakh vadaiyan ji! Waheguru bless the royal couple with infinite love.", timestamp: new Date(Date.now() - 3600000 * 6).toISOString(), upiRef: "UPI/987228/993" },
    { id: "sh4", guestName: "David & Sarah D'Souza", amount: 2100, blessing: "Wishing you both a lifetime of laughter, joy and togetherness!", timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), upiRef: "UPI/982213/114" }
  ],
  photos: [
    { id: "p1", guestName: "Rohan Mehta", caption: "The royal courtyard at sunset during Haldi! ✨", imageUrl: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80", faceTag: "Haldi & Phere", aiTaggedFaces: ["Haldi & Phere", "Bride & Groom"], likes: 24, timestamp: new Date(Date.now() - 3600000 * 18).toISOString() },
    { id: "p2", guestName: "Priya Sharma", caption: "Baraat entry with live Punjabi Dhol symphony! 🎉", imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80", faceTag: "Baraat & Dhol", aiTaggedFaces: ["Baraat & Dhol", "Groom Squad"], likes: 38, timestamp: new Date(Date.now() - 3600000 * 14).toISOString() },
    { id: "p3", guestName: "Simran Kaur", caption: "Beautiful phoolon ki chadar for the bride 🌸", imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80", faceTag: "Bride & Groom", aiTaggedFaces: ["Bride & Groom", "Bridal Entry"], likes: 45, timestamp: new Date(Date.now() - 3600000 * 8).toISOString() },
    { id: "p4", guestName: "Kabir's College Friends", caption: "Sangeet night squad with the groom! 🕺", imageUrl: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80", faceTag: "Candid Moments", aiTaggedFaces: ["Candid Moments", "Sangeet Night"], likes: 52, timestamp: new Date(Date.now() - 3600000 * 4).toISOString() }
  ],
  playlist: [
    { id: "pl1", title: "Kala Chashma (Sangeet Finale)", artist: "Baadshah & Neha Kakkar", category: "Sangeet", votes: 48, requestedBy: "Bride Squad" },
    { id: "pl2", title: "Sauda Khara Khara (Baraat Dhol)", artist: "Diljit Dosanjh & Sukhbir", category: "Baraat", votes: 42, requestedBy: "Groom's Gang" },
    { id: "pl3", title: "Gallan Goodiyaan (Family Flashmob)", artist: "Shankar Mahadevan & Farhan", category: "Sangeet", votes: 39, requestedBy: "Mama & Chacha Ji" },
    { id: "pl4", title: "Mast Magan (Varmala Entry)", artist: "Arijit Singh", category: "Varmala", votes: 35, requestedBy: "The Couple" },
    { id: "pl5", title: "London Thumakda (Haldi Rain)", artist: "Labh Janjua & Sonu Kakkar", category: "Haldi", votes: 29, requestedBy: "Ananya's Sisters" }
  ],
  tables: [
    { id: "tbl1", name: "Table 1: Royal VVIP & Grandparents", capacity: 8, zone: "Palace Terrace", guests: ["Suresh Sharma", "Meena Sharma", "Uncle Rajesh Kapoor", "Dadi Ji"] },
    { id: "tbl2", name: "Table 2: Bride Immediate Family", capacity: 10, zone: "Lake View Lawn", guests: ["Tariq Khan", "Fatima Khan", "Priya Mehta", "Rohan Mehta"] },
    { id: "tbl3", name: "Table 3: Groom Immediate Family", capacity: 10, zone: "Lake View Lawn", guests: ["Bhai Harpreet Singh", "Simran Kaur", "Vikram Singhania"] },
    { id: "tbl4", name: "Table 4: College & Friends Lounge", capacity: 12, zone: "Poolside Gazebo", guests: ["David D'Souza", "Sarah D'Souza", "Rohit Best Man"] }
  ],
  governance: {
    telemetry: {
      grossMerchandiseValue: "₹4,85,00,000",
      escrowInCustody: "₹1,92,40,000",
      activeWeddingsCount: 18,
      verifiedVendorsCount: 46,
      kycQueueCount: 3,
      disputeRate: "0.00%",
      priceShieldSavings: "₹24,80,000"
    },
    kycQueue: [
      {
        id: "kyc-1",
        vendorName: "Heritage Mandap Decorators & Co.",
        category: "Decor & Production",
        city: "Udaipur",
        gstNumber: "08AAACH7412K1Z9",
        bankName: "HDFC Bank (Pichola Branch)",
        accountNumber: "50200048192831",
        ifscCode: "HDFC0001429",
        documentsSubmitted: ["GST Certificate", "Cancelled Cheque", "FSSAI / Safety Audit", "Portfolio Dossier"],
        status: "Under Audit",
        submittedDate: "2026-11-01"
      },
      {
        id: "kyc-2",
        vendorName: "Shree Giriraj Royal Shehnai Ensemble",
        category: "Music & Shehnai",
        city: "Varanasi / Delhi",
        gstNumber: "07AABFG9182E1Z4",
        bankName: "State Bank of India",
        accountNumber: "38910029102",
        ifscCode: "SBIN0000691",
        documentsSubmitted: ["Aadhaar KYC", "Bank Passbook", "All-India Radio A-Grade Artist Certificate"],
        status: "Approved",
        submittedDate: "2026-10-28"
      }
    ],
    escrowReleases: [
      {
        id: "escrow-101",
        weddingId: "w1",
        coupleName: "Ananya & Kabir",
        vendorName: "The Leela Palace Udaipur",
        milestone: "50% Palace Booking Advance & Mandap Setup Deposit",
        totalAmount: 425000,
        bankWireRef: "HDFC-RTGS-20261102-881921",
        signatory1_HostConsent: { signed: true, signerName: "Kabir Mehta (Groom)", timestamp: "2026-11-01 14:32 IST" },
        signatory2_AdminApproval: { signed: true, signerName: "Chief Escrow Auditor (SmartShaadi.com)", timestamp: "2026-11-01 16:15 IST" },
        status: "Disbursed via HDFC Wire",
        disbursementDate: "2026-11-01"
      },
      {
        id: "escrow-102",
        weddingId: "w1",
        coupleName: "Ananya & Kabir",
        vendorName: "WedMoire 4K Cinema & Drone Studio",
        milestone: "25% Mobilization Advance for 4K RED Rigs & Drone Pilot",
        totalAmount: 93750,
        bankWireRef: "HDFC-NEFT-20261102-441029",
        signatory1_HostConsent: { signed: true, signerName: "Ananya Sharma (Bride)", timestamp: "2026-11-02 11:20 IST" },
        signatory2_AdminApproval: { signed: false, signerName: "Chief Escrow Auditor", timestamp: null },
        status: "Awaiting Admin Dual-Signatory Signature",
        disbursementDate: "Pending"
      }
    ],
    shubhMuhuratCalendar: [
      { date: "2026-11-26", day: "Thursday", nakshatra: "Rohini Nakshatra", tithi: "Shukla Dwitiya", suitability: "Auspicious for Mehendi & Ring Exchange" },
      { date: "2026-11-27", day: "Friday", nakshatra: "Mrigashirsha", tithi: "Shukla Tritiya", suitability: "High Energy for Sangeet & Qawwali Night" },
      { date: "2026-11-28", day: "Saturday", nakshatra: "Ardra / Punarvasu", tithi: "Shukla Chaturthi", suitability: "Supreme Shubh Muhurat for Saat Phere / Nikah" },
      { date: "2026-12-12", day: "Saturday", nakshatra: "Pushya Nakshatra", tithi: "Shukla Panchami", suitability: "Winter Royal Weddings Peak Date" },
      { date: "2026-12-14", day: "Monday", nakshatra: "Magha Nakshatra", tithi: "Shukla Saptami", suitability: "Grand Reception & Walima Favored" }
    ]
  }
};
