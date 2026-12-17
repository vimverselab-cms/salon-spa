/* ==========================================================================
   VELVET BLUSH — owner configuration
   This is the ONLY file most owners need to edit.
   Everything else reads these values through CONFIG.
   ========================================================================== */
const CONFIG = {
  /* Brand ------------------------------------------------------------------ */
  brandName: "Velvet Blush",
  brandTagline: "Salon & Spa",
  refPrefix: "VB",

  /* WhatsApp — international format, no + and no spaces --------------------- */
  whatsappNumber: "8801817807594",
  whatsappGreeting: "Hi, I want to book a salon appointment",
  whatsappBubbleText: "Book your appointment",

  /* Money & booking ------------------------------------------------------- */
  currency: "৳",
  openHours: {
    start: "10:00",
    end: "20:00",
    slotMinutes: 30,
    closedDays: ["Tue"] // Sun, Mon, Tue, Wed, Thu, Fri, Sat
  },
  bookingLeadMinutes: 60,  // hide slots that start too soon today
  bookingDaysAhead: 21,    // date rail length
  homeServiceFee: 500,
  trialSessionFee: 3000,   // bridal trial session, add-on price
  homeServiceAreas: [
    "Gulshan", "Banani", "Baridhara", "Dhanmondi", "Uttara",
    "Bashundhara R/A", "Mohakhali", "Tejgaon", "Mirpur", "Other"
  ],

  /* Contact --------------------------------------------------------------- */
  contact: {
    phoneDisplay: "+880 1817 807594",
    phoneRaw: "+8801817807594",
    email: "hello@velvetblush.com.bd",
    address: "House 42, Level 2, Road 11, Block D, Gulshan 1, Dhaka 1212",
    landmark: "Two doors north of Gulshan 1 Circle",
    mapQuery: "Gulshan 1 Circle, Dhaka 1212",
    mapUrl: "https://maps.google.com/?q=Gulshan+1+Circle+Dhaka"
  },
  social: {
    facebook: "https://www.facebook.com/",
    instagram: "https://www.instagram.com/",
    youtube: "https://www.youtube.com/",
    tiktok: "https://www.tiktok.com/",
    whatsapp: "https://wa.me/8801817807594"
  },

  /* Storage — versioned, per brand ---------------------------------------- */
  storageKeys: {
    cart: "vb.cart.v1",
    client: "vb.client.v1",
    history: "vb.history.v1",
    theme: "vb.theme.v1",
    recent: "vb.recent.v1",
    waTip: "vb.waTip.v1"
  },

  /* Small print ------------------------------------------------------------ */
  offersEnd: "", // ISO date, leave empty to use the last day of this month
  foundedYear: 2016
};

window.CONFIG = CONFIG;
