/* ==========================================================================
   M.A. Construction Services — site content
   --------------------------------------------------------------------------
   PHOTOS: every image field takes either
     - a placeholder illustration, "scene:<room>:<state>:<finish>:<cabinet>"
     - or a real photo path, e.g. "photos/chisos-after-01.jpg"
   --------------------------------------------------------------------------
   RULE: every project here is a real MA Construction job. No invented
   projects, cities or timelines. No purchase price, ARV or value-added
   figure is published until it is backed by a closing statement or
   appraisal — use the `result` field only when that is true.
   ========================================================================== */

window.MA = {
  company: {
    name: "M.A. Construction Services",
    phone: "(512) 763-2391",
    email: "m.aconstructionserv1@gmail.com",
    area: "San Marcos to Killeen",
    instagram: "#",                      // pending — account not created yet
    facebook: "#",                       // pending — account not created yet
    google: "#"                          // pending — profile verification
  },

  /* Hero before/after — real Chisos photos, East Austin */
  hero: {
    before: "photos/chisos-before-01.jpg",
    after: "photos/chisos-after-01.jpg",
    caption: "The Chisos Project",
    place: "East Austin, TX"
  },

  /* ---------------- Projects (the gallery) ----------------
     type: flip | rental | makeready | prelisting
     result: leave "" until a verifiable number exists (see rule above) */
  projects: [
    {
      id: "chisos",
      name: "The Chisos Project",
      city: "East Austin",
      type: "flip",
      days: "",
      purchase: "",
      arv: "",
      before: "photos/chisos-before-01.jpg",
      after: "photos/chisos-after-01.jpg",
      progress: ["photos/chisos-before-01.jpg", "photos/chisos-after-02.jpg", "photos/chisos-after-01.jpg"],
      scope: ["Roof", "Windows", "Exterior paint", "Fencing", "New driveway", "Sod & landscaping", "Patio"],
      summary: "A tired exterior with a cracked driveway, bare dirt and worn stone. We replaced the roof and windows, repainted inside and out, rebuilt the drive, replaced the fence and brought the yard back with new sod."
    },
    {
      id: "trianon",
      name: "The Trianon Project",
      city: "North Austin",
      type: "flip",
      days: "",
      purchase: "",
      arv: "",
      before: "photos/trianon-before-01.jpg",
      after: "photos/trianon-after-01.jpg",
      progress: ["photos/trianon-before-01.jpg", "photos/trianon-after-01.jpg"],
      scope: ["Full interior remodel", "Kitchen", "LVP throughout", "Interior paint", "Recessed lighting", "Stone fireplace", "Ceiling fans"],
      summary: "An open-plan living and kitchen remodel. New cabinetry, counters and appliances, plank flooring throughout, recessed lighting, and a reclaimed-beam and stone fireplace detail that gave the room its character back."
    },
    {
      id: "chaco",
      name: "The Chaco Project",
      city: "Cedar Park",
      type: "flip",
      days: "",
      purchase: "",
      arv: "",
      before: "",
      after: "photos/chaco-after-01.jpg",
      progress: ["photos/chaco-after-01.jpg"],
      scope: ["Full bathroom", "Tile shower surround", "New tub", "Vanity & counter", "Fixtures", "Flooring", "Paint"],
      summary: "A full bathroom rebuild finished for the market: marble-look porcelain surround with a recessed niche, new tub, vanity with quartz top, brushed fixtures, plank-look tile floor and fresh paint."
    }
  ],

  /* ---------- Room by Room (single-room / small jobs) ---------- */
  rooms: [
    { name: "Exterior & landscaping", city: "East Austin", days: "", before: "photos/chisos-before-01.jpg", after: "photos/chisos-after-02.jpg", tags: ["Roof", "Windows", "Sod", "Fence", "Driveway"] },
    { name: "Living & kitchen", city: "North Austin", days: "", before: "photos/trianon-before-01.jpg", after: "photos/trianon-after-01.jpg", tags: ["Kitchen", "LVP", "Paint", "Lighting"] }
  ],

  /* ---------------- Testimonials ----------------
     Empty on purpose. Real client words go here once we have them.
     Do not reinstate sample quotes. */
  testimonials: [],
  videos: []
};
