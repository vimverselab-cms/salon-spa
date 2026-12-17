/* ==========================================================================
   VELVET BLUSH — catalogue
   Edit services, packages, stylists, offers and gallery copy here.
   All photos are copyright-free CDN assets; see assets/CREDITS.md.
   ========================================================================== */
(function () {
  "use strict";

  /* Build a sized Unsplash URL so every page loads fast and never shifts. */
  function photo(id, w, h, crop) {
    return "https://images.unsplash.com/" + id +
      "?w=" + w + "&h=" + h + "&q=80&auto=format&fit=crop" +
      (crop ? "&crop=" + crop : "");
  }

  /* ------------------------------------------------------------------------
     Service categories
     ------------------------------------------------------------------------ */
  var categories = [
    {
      id: "hair", name: "Hair", label: "Cut, colour & care", icon: "scissors",
      blurb: "Face-shape-led cuts, gloss colour and scalp rituals that grow out beautifully.",
      from: 1200, img: photo("photo-1580618672591-eb180b1a973f", 720, 900),
      fallback: "/assets/img/fallback-hair.svg"
    },
    {
      id: "skin", name: "Skin", label: "Facials & glow", icon: "sparkles",
      blurb: "Barrier-first facials, gentle exfoliation and quiet time under warm steam.",
      from: 600, img: photo("photo-1570172619644-dfd03ed5d881", 720, 900),
      fallback: "/assets/img/fallback-skin.svg"
    },
    {
      id: "nails", name: "Nails", label: "Hands & feet", icon: "hand",
      blurb: "Precise gel work, strengthening treatments and colour that lasts three weeks.",
      from: 250, img: photo("photo-1610992015762-45dca7fa3a85", 720, 900),
      fallback: "/assets/img/fallback-nails.svg"
    },
    {
      id: "makeup", name: "Makeup", label: "Bridal & party", icon: "brush",
      blurb: "Skin-matched base, soft definition and finishes photographed in daylight.",
      from: 1500, img: photo("photo-1773688189414-7637b9b138e1", 720, 900),
      fallback: "/assets/img/fallback-makeup.svg"
    },
    {
      id: "spa", name: "Spa", label: "Body & stillness", icon: "flower-2",
      blurb: "Warm oils, slow pressure and a treatment room that asks you to stay a while.",
      from: 2800, img: photo("photo-1639162906614-0603b0ae95fd", 720, 900),
      fallback: "/assets/img/fallback-spa.svg"
    },
    {
      id: "mens", name: "Men's grooming", label: "Cut, shave & skin", icon: "scissors",
      blurb: "Sharp fades, hot-towel shaves and skin work designed around a shorter visit.",
      from: 500, img: photo("photo-1599011176306-4a96f1516d4d", 720, 900),
      fallback: "/assets/img/fallback-barber.svg"
    }
  ];

  /* ------------------------------------------------------------------------
     Services — price in BDT, duration in minutes
     ------------------------------------------------------------------------ */
  var services = [
    /* Hair ----------------------------------------------------------------- */
    {
      id: "svc-cut", name: "Signature Cut & Blow-dry", category: "hair",
      price: 2500, priceFrom: false, durationMin: 60, gender: "Unisex",
      homeService: false, popular: true,
      description: "A face-shape-led cut, washed with our scalp ritual and finished by hand."
    },
    {
      id: "svc-blowdry", name: "Blow-dry & Styling", category: "hair",
      price: 1200, priceFrom: false, durationMin: 45, gender: "Unisex",
      homeService: true, popular: true,
      description: "Volume, soft waves or a sleek finish, set to hold through Dhaka humidity."
    },
    {
      id: "svc-colour", name: "Gloss & Global Colour", category: "hair",
      price: 8500, priceFrom: true, durationMin: 180, gender: "Women",
      homeService: false, popular: true,
      description: "Ammonia-free colour matched to your skin, with a shine-sealing gloss."
    },
    {
      id: "svc-keratin", name: "Keratin Smoothening", category: "hair",
      price: 12000, priceFrom: true, durationMin: 240, gender: "Women",
      homeService: false, popular: false,
      description: "Frizz control that keeps movement in the hair instead of flattening it."
    },
    {
      id: "svc-scalp", name: "Scalp Detox Ritual", category: "hair",
      price: 2800, priceFrom: false, durationMin: 60, gender: "Unisex",
      homeService: false, popular: false,
      description: "Clarifying clay, a slow massage and a cool finish for a congested scalp."
    },
    {
      id: "svc-hairspa", name: "Hair Spa & Steam", category: "hair",
      price: 1800, priceFrom: false, durationMin: 60, gender: "Unisex",
      homeService: true, popular: true,
      description: "Deep conditioning under steam, with a fifteen-minute head massage."
    },
    {
      id: "svc-bridal-hair", name: "Bridal Hair Styling", category: "hair",
      price: 6000, priceFrom: true, durationMin: 90, gender: "Women",
      homeService: true, popular: false,
      description: "A trial-led updo or soft set, pinned for a full day of celebration."
    },

    /* Skin ----------------------------------------------------------------- */
    {
      id: "svc-radiance", name: "Radiance Facial", category: "skin",
      price: 3500, priceFrom: false, durationMin: 75, gender: "Unisex",
      homeService: true, popular: true,
      description: "Double cleanse, gentle enzyme polish and a vitamin-C veil for instant light."
    },
    {
      id: "svc-hydra", name: "Hydra Glow Facial", category: "skin",
      price: 5200, priceFrom: false, durationMin: 90, gender: "Unisex",
      homeService: false, popular: true,
      description: "A water-led resurfacing facial that clears congestion without irritation."
    },
    {
      id: "svc-collagen", name: "Collagen Lift Facial", category: "skin",
      price: 6500, priceFrom: false, durationMin: 90, gender: "Women",
      homeService: false, popular: false,
      description: "Firming massage, peptide serum and cooling globes for a lifted finish."
    },
    {
      id: "svc-clarify", name: "Clarifying Facial", category: "skin",
      price: 4200, priceFrom: false, durationMin: 75, gender: "Unisex",
      homeService: false, popular: false,
      description: "A calm, non-stripping facial for oiliness, breakouts and monsoon congestion."
    },
    {
      id: "svc-guasha", name: "Rose Quartz Gua Sha Lift", category: "skin",
      price: 3800, priceFrom: false, durationMin: 60, gender: "Women",
      homeService: false, popular: false,
      description: "Sculpting stone work with a rosehip oil slip, focused on jaw and brow."
    },
    {
      id: "svc-threading", name: "Full Face Threading", category: "skin",
      price: 600, priceFrom: false, durationMin: 25, gender: "Women",
      homeService: true, popular: true,
      description: "Brow shaping, upper lip and chin, finished with a soothing aloe gel."
    },
    {
      id: "svc-wax", name: "Full Arms & Underarm Wax", category: "skin",
      price: 1500, priceFrom: false, durationMin: 45, gender: "Women",
      homeService: true, popular: false,
      description: "Low-temperature honey wax, gentle on reactive skin and quick to work."
    },

    /* Nails ---------------------------------------------------------------- */
    {
      id: "svc-gel-mani", name: "Gel Manicure", category: "nails",
      price: 1200, priceFrom: false, durationMin: 45, gender: "Unisex",
      homeService: true, popular: true,
      description: "Shape, cuticle care and a long-wear gel colour from our seasonal palette."
    },
    {
      id: "svc-spa-mani", name: "Spa Manicure", category: "nails",
      price: 1800, priceFrom: false, durationMin: 60, gender: "Women",
      homeService: true, popular: false,
      description: "A warm hand soak, sugar scrub and massage before your polish."
    },
    {
      id: "svc-gel-pedi", name: "Gel Pedicure", category: "nails",
      price: 1600, priceFrom: false, durationMin: 50, gender: "Unisex",
      homeService: true, popular: true,
      description: "A foot soak, precise shaping and gel colour that survives the city."
    },
    {
      id: "svc-nail-art", name: "Nail Art · per nail", category: "nails",
      price: 250, priceFrom: true, durationMin: 15, gender: "Women",
      homeService: false, popular: false,
      description: "Chrome, fine line or a single petal — priced per nail, designed with you."
    },
    {
      id: "svc-acrylic", name: "Acrylic Extensions", category: "nails",
      price: 3500, priceFrom: true, durationMin: 120, gender: "Women",
      homeService: false, popular: false,
      description: "Lightweight extensions built for length, with a natural apex and clean edge."
    },
    {
      id: "svc-paraffin", name: "Paraffin Hand Ritual", category: "nails",
      price: 1500, priceFrom: false, durationMin: 40, gender: "Women",
      homeService: true, popular: false,
      description: "Warm paraffin, a soft brush massage and deep hydration for dry hands."
    },

    /* Makeup --------------------------------------------------------------- */
    {
      id: "svc-party-makeup", name: "Soft Glam Party Makeup", category: "makeup",
      price: 5500, priceFrom: false, durationMin: 90, gender: "Women",
      homeService: true, popular: true,
      description: "Skin-matched base, soft smoke and a lash, finished with a setting veil."
    },
    {
      id: "svc-engagement", name: "Engagement Makeup", category: "makeup",
      price: 12000, priceFrom: true, durationMin: 120, gender: "Women",
      homeService: true, popular: false,
      description: "Long-wear bridal-adjacent glam for an engagement or reception dinner."
    },
    {
      id: "svc-bridal-makeup", name: "Bridal Day Makeup", category: "makeup",
      price: 18000, priceFrom: true, durationMin: 180, gender: "Women",
      homeService: true, popular: true,
      description: "A trial-led bridal look built to survive holud, tears and a long reception."
    },
    {
      id: "svc-trial", name: "Bridal Trial & Consultation", category: "makeup",
      price: 3000, priceFrom: false, durationMin: 60, gender: "Women",
      homeService: true, popular: false,
      description: "Try two looks, settle the palette and lock the timeline before the week."
    },
    {
      id: "svc-saree", name: "Saree Draping", category: "makeup",
      price: 1500, priceFrom: false, durationMin: 30, gender: "Women",
      homeService: true, popular: true,
      description: "A crisp pleat, a secure pin and a drape that holds through the photographs."
    },
    {
      id: "svc-lashes", name: "Eyelash Extensions", category: "makeup",
      price: 3000, priceFrom: true, durationMin: 90, gender: "Women",
      homeService: false, popular: false,
      description: "Classic or hybrid sets, mapped to your eye shape and applied lash by lash."
    },
    {
      id: "svc-brow", name: "Brow Lamination & Tint", category: "makeup",
      price: 2500, priceFrom: false, durationMin: 45, gender: "Women",
      homeService: false, popular: false,
      description: "Brushed-up brows with a soft tint, shaped to frame the face."
    },

    /* Spa ------------------------------------------------------------------ */
    {
      id: "svc-swedish", name: "Swedish Massage · 60 min", category: "spa",
      price: 4500, priceFrom: false, durationMin: 60, gender: "Unisex",
      homeService: true, popular: true,
      description: "Long, warming strokes with a light-medium pressure to reset the body."
    },
    {
      id: "svc-deep", name: "Deep Tissue Massage", category: "spa",
      price: 5000, priceFrom: false, durationMin: 60, gender: "Unisex",
      homeService: true, popular: false,
      description: "Focused work through the shoulders and lower back for desk-bound days."
    },
    {
      id: "svc-aroma", name: "Aromatherapy Ritual", category: "spa",
      price: 5500, priceFrom: false, durationMin: 75, gender: "Unisex",
      homeService: true, popular: true,
      description: "A blend chosen for your mood, slow pressure and a warm oil finish."
    },
    {
      id: "svc-stone", name: "Hot Stone Therapy", category: "spa",
      price: 6200, priceFrom: false, durationMin: 90, gender: "Unisex",
      homeService: false, popular: false,
      description: "Warm basalt stones and oil work to melt tension without deep pressure."
    },
    {
      id: "svc-couples", name: "Balinese Couples Massage", category: "spa",
      price: 11000, priceFrom: false, durationMin: 90, gender: "Unisex",
      homeService: false, popular: true,
      description: "Two therapists, one quiet room and ninety minutes that belong to you both."
    },
    {
      id: "svc-body", name: "Body Polish & Wrap", category: "spa",
      price: 6000, priceFrom: false, durationMin: 90, gender: "Women",
      homeService: false, popular: false,
      description: "A salt-and-oil polish, warm cocoon wrap and a light finishing lotion."
    },
    {
      id: "svc-reflex", name: "Foot Reflexology", category: "spa",
      price: 2800, priceFrom: false, durationMin: 45, gender: "Unisex",
      homeService: true, popular: false,
      description: "Pressure-point work through the feet and calves — good after a long week."
    },
    {
      id: "svc-hammam", name: "Hammam Steam Ritual", category: "spa",
      price: 3200, priceFrom: false, durationMin: 45, gender: "Women",
      homeService: false, popular: false,
      description: "Steam, black soap and a kessa mitt for skin that feels properly clean."
    },

    /* Men's grooming -------------------------------------------------------- */
    {
      id: "svc-mens-cut", name: "Men's Signature Cut", category: "mens",
      price: 1500, priceFrom: false, durationMin: 45, gender: "Men",
      homeService: true, popular: true,
      description: "Scissor-led shape, a clean neckline and a finish that works without product."
    },
    {
      id: "svc-beard", name: "Beard Sculpt & Hot Towel", category: "mens",
      price: 1000, priceFrom: false, durationMin: 30, gender: "Men",
      homeService: true, popular: true,
      description: "Line, length and a warm towel with an unscented post-shave balm."
    },
    {
      id: "svc-charcoal", name: "Charcoal Detox Facial", category: "mens",
      price: 2800, priceFrom: false, durationMin: 60, gender: "Men",
      homeService: false, popular: false,
      description: "A deep-cleaning facial for city skin, with extraction kept gentle."
    },
    {
      id: "svc-head", name: "Head Massage & Hair Spa", category: "mens",
      price: 2000, priceFrom: false, durationMin: 45, gender: "Men",
      homeService: true, popular: true,
      description: "Relief for a tight scalp and shoulders, plus a light conditioning mask."
    },
    {
      id: "svc-mens-mani", name: "Men's Gel Manicure", category: "mens",
      price: 900, priceFrom: false, durationMin: 40, gender: "Men",
      homeService: true, popular: false,
      description: "Neat cuticles and a matte or clear gel — no colour, no fuss."
    },
    {
      id: "svc-earwax", name: "Ear & Nose Wax", category: "mens",
      price: 500, priceFrom: false, durationMin: 20, gender: "Men",
      homeService: true, popular: false,
      description: "Quick, hygienic waxing with a soothing post-wax gel."
    }
  ];

  /* ------------------------------------------------------------------------
     Packages
     ------------------------------------------------------------------------ */
  var packages = [
    {
      id: "pkg-bridal-crown", name: "Bridal Crown", type: "Bridal",
      price: 28500, oldPrice: 32400, durationMin: 420, badge: "Most booked",
      img: photo("photo-1610173827043-9db50e0d8ef9", 900, 700, "faces"),
      fallback: "/assets/img/fallback-bridal.svg",
      blurb: "The full wedding-morning arc: skin, hair, makeup, saree and finishing touches, in one unhurried sitting.",
      serviceIds: ["svc-radiance", "svc-bridal-makeup", "svc-bridal-hair", "svc-saree", "svc-threading", "svc-gel-mani", "svc-gel-pedi"],
      note: "Trial session available as an add-on. Book at least 30 days ahead."
    },
    {
      id: "pkg-holud", name: "Holud Radiance", type: "Bridal",
      price: 11500, oldPrice: 14400, durationMin: 320, badge: "Seasonal",
      img: photo("photo-1617627143750-d86bc21e42bb", 900, 700, "faces"),
      fallback: "/assets/img/fallback-bridal.svg",
      blurb: "A glow-first holud look in marigold-adjacent tones, with hair that stays soft in the heat.",
      serviceIds: ["svc-radiance", "svc-hairspa", "svc-party-makeup", "svc-saree", "svc-paraffin", "svc-threading"],
      note: "Best booked 7–14 days before the holud evening."
    },
    {
      id: "pkg-reception", name: "Reception Icon", type: "Bridal",
      price: 22500, oldPrice: 26300, durationMin: 445, badge: "Editorial",
      img: photo("photo-1600685890506-593fdf55949b", 900, 700, "faces"),
      fallback: "/assets/img/fallback-bridal.svg",
      blurb: "A polished reception look — sculpted base, lashes and a drape built for the stage.",
      serviceIds: ["svc-engagement", "svc-bridal-hair", "svc-lashes", "svc-gel-mani", "svc-threading", "svc-radiance"],
      note: "Includes a 30-minute touch-up window before you leave."
    },
    {
      id: "pkg-party", name: "Party Glam", type: "Party",
      price: 7500, oldPrice: 10400, durationMin: 225, badge: "Save ৳2,900",
      img: photo("photo-1709477542149-f4e0e21d590b", 900, 700, "faces"),
      fallback: "/assets/img/fallback-makeup.svg",
      blurb: "Soft glam makeup, a blow-dry, fresh nails and brows for the evening you have been planning.",
      serviceIds: ["svc-party-makeup", "svc-blowdry", "svc-gel-mani", "svc-brow"],
      note: "Available at the salon or at home across Gulshan and Banani."
    },
    {
      id: "pkg-spa-two", name: "Spa Day for Two", type: "Spa day",
      price: 14000, oldPrice: 16000, durationMin: 180, badge: "For two",
      img: photo("photo-1544161515-4ab6ce6db874", 900, 700),
      fallback: "/assets/img/fallback-spa.svg",
      blurb: "Two warm-oil massages and two radiance facials, side by side, with tea in between.",
      serviceIds: ["svc-swedish", "svc-aroma", "svc-radiance"],
      note: "Two guests, two therapists, one private room. Add lunch on request."
    },
    {
      id: "pkg-mother", name: "Mother & Daughter Glow", type: "Spa day",
      price: 9000, oldPrice: 10600, durationMin: 150, badge: "Two guests",
      img: photo("photo-1598901986949-f593ff2a31a6", 900, 700),
      fallback: "/assets/img/fallback-skin.svg",
      blurb: "A shared afternoon of facials and spa manicures — a quiet gift that does not need wrapping.",
      serviceIds: ["svc-radiance", "svc-spa-mani"],
      note: "Suitable for ages 12 and up. Two guests included."
    }
  ];

  /* ------------------------------------------------------------------------
     Memberships (enquired on WhatsApp, not added to the booking bag)
     ------------------------------------------------------------------------ */
  var memberships = [
    {
      id: "mem-glow", name: "The Glow Club", price: 3500, period: "month",
      oldPrice: 4200, popular: false,
      perks: ["One radiance facial each month", "15% off all hair services", "Priority weekday slots", "Free brow shaping on your birthday month"]
    },
    {
      id: "mem-velvet", name: "The Velvet Circle", price: 7500, period: "month",
      oldPrice: 9000, popular: true,
      perks: ["Two treatments a month, any category", "20% off packages and spa", "Complimentary blow-dry before events", "A dedicated stylist and saved notes"]
    },
    {
      id: "mem-bridal", name: "Bridal Year", price: 25000, period: "year",
      oldPrice: 32000, popular: false,
      perks: ["Trial, holud and bridal day covered", "Two guests at 20% off each visit", "Skin plan across twelve months", "Home service fee waived in Gulshan"]
    }
  ];

  /* ------------------------------------------------------------------------
     Stylists & therapists
     ------------------------------------------------------------------------ */
  var stylists = [
    {
      id: "ayesha", name: "Ayesha Rahman", role: "Creative Director",
      specialities: ["Precision cuts", "Balayage", "Bridal hair"], rating: 4.9, reviews: 212,
      days: ["Sat", "Sun", "Mon", "Wed", "Thu"], since: 2016,
      photo: photo("photo-1494790108377-be9c29b29330", 520, 640, "faces"),
      fallback: "/assets/img/fallback-hair.svg",
      bio: "Trained in London, Ayesha is the reason our colour grows out so gracefully."
    },
    {
      id: "farhana", name: "Farhana Islam", role: "Senior Esthetician",
      specialities: ["Barrier repair", "Hydra facial", "Acne care"], rating: 4.8, reviews: 168,
      days: ["Sat", "Mon", "Wed", "Thu", "Fri"], since: 2018,
      photo: photo("photo-1674932668403-33398b81c92f", 520, 640, "faces"),
      fallback: "/assets/img/fallback-skin.svg",
      bio: "Farhana reads skin before she treats it — expect a plan, not a hard sell."
    },
    {
      id: "nazia", name: "Nazia Sultana", role: "Nail Artist",
      specialities: ["Gel art", "Extensions", "Pedicure"], rating: 4.9, reviews: 143,
      days: ["Sun", "Mon", "Wed", "Thu", "Fri"], since: 2019,
      photo: photo("photo-1563170446-9c3c0622d8a9", 520, 640, "faces"),
      fallback: "/assets/img/fallback-nails.svg",
      bio: "Known for a clean cuticle line and the finest chrome detail in Gulshan."
    },
    {
      id: "rifat", name: "Rifat Hossain", role: "Master Barber",
      specialities: ["Skin fades", "Beard sculpting", "Hot towel"], rating: 4.8, reviews: 197,
      days: ["Sat", "Sun", "Mon", "Wed", "Thu", "Fri"], since: 2017,
      photo: photo("photo-1506794778202-cad84cf45f1d", 520, 640, "faces"),
      fallback: "/assets/img/fallback-barber.svg",
      bio: "Rifat keeps a short appointment feeling unhurried, with a straight razor finish."
    },
    {
      id: "maliha", name: "Maliha Chowdhury", role: "Bridal Makeup Artist",
      specialities: ["Bridal", "Soft glam", "Editorial"], rating: 5.0, reviews: 124,
      days: ["Sat", "Sun", "Wed", "Thu", "Fri"], since: 2015,
      photo: photo("photo-1770576568718-6747e3d85de8", 520, 640, "faces"),
      fallback: "/assets/img/fallback-bridal.svg",
      bio: "Maliha builds bridal looks in daylight so the photographs never surprise you."
    },
    {
      id: "sanjida", name: "Sanjida Karim", role: "Senior Spa Therapist",
      specialities: ["Deep tissue", "Aromatherapy", "Hot stone"], rating: 4.9, reviews: 156,
      days: ["Sat", "Sun", "Mon", "Thu", "Fri"], since: 2018,
      photo: photo("photo-1531123897727-8f129e1688ce", 520, 640, "faces"),
      fallback: "/assets/img/fallback-spa.svg",
      bio: "Sanjida works slowly and checks in quietly — the room is yours for the hour."
    }
  ];

  /* ------------------------------------------------------------------------
     Offers
     ------------------------------------------------------------------------ */
  var offers = [
    {
      id: "off-glow-hour", tag: "Mon–Wed · 10 AM–1 PM",
      title: "Weekday Glow Hour",
      text: "20% off every facial when you book the first three hours of the day. Same therapist, quieter salon.",
      code: "GLOW20", tone: "blush"
    },
    {
      id: "off-two", tag: "Sat–Sun · all day",
      title: "Two for the weekend",
      text: "Spa Day for Two at ৳12,500 instead of ৳14,000. Two massages, two facials, one private room.",
      code: "TOGETHER", tone: "gold"
    },
    {
      id: "off-bridal", tag: "Book 45+ days ahead",
      title: "Bridal early bird",
      text: "10% off Bridal Crown and Reception Icon, plus a complimentary trial session when you book early.",
      code: "BRIDAL10", tone: "plum"
    }
  ];

  /* ------------------------------------------------------------------------
     Reviews
     ------------------------------------------------------------------------ */
  var reviews = [
    {
      name: "Nusrat Jahan", area: "Gulshan 2", service: "Hydra Glow Facial",
      rating: 5, date: "2 weeks ago", avatar: "https://i.pravatar.cc/96?img=5",
      quote: "The first facial in Dhaka that did not leave my skin angry. Farhana wrote down what she used and what to avoid — I have already booked the next one."
    },
    {
      name: "Tania Rahman", area: "Banani", service: "Bridal Crown",
      rating: 5, date: "1 month ago", avatar: "https://i.pravatar.cc/96?img=9",
      quote: "Maliha did my trial in daylight and adjusted the base twice until it looked like skin. On the day, everything held from the holud photographs to the last dance."
    },
    {
      name: "Farzana Karim", area: "Baridhara", service: "Aromatherapy Ritual",
      rating: 5, date: "3 weeks ago", avatar: "https://i.pravatar.cc/96?img=12",
      quote: "I came in with a headache and left feeling like I had slept for nine hours. The room smells faintly of neroli and nobody rushes you out."
    },
    {
      name: "Rifat Chowdhury", area: "Mohakhali", service: "Men's Signature Cut",
      rating: 4, date: "5 days ago", avatar: "https://i.pravatar.cc/96?img=15",
      quote: "Rifat actually listens about length. Clean neckline, no product overload, and the hot towel at the end is worth the visit on its own."
    },
    {
      name: "Maliha Noor", area: "Dhanmondi", service: "Gel Manicure",
      rating: 5, date: "1 week ago", avatar: "https://i.pravatar.cc/96?img=20",
      quote: "Three weeks in and not a single lifted edge. The colour range is edited rather than endless, which I prefer."
    },
    {
      name: "Sadia Islam", area: "Uttara", service: "Party Glam",
      rating: 5, date: "2 months ago", avatar: "https://i.pravatar.cc/96?img=23",
      quote: "Booked the home service for a cousin's reception. They arrived early, set up in a corner and left the room tidier than they found it."
    },
    {
      name: "Ayesha Siddiqua", area: "Bashundhara R/A", service: "Keratin Smoothening",
      rating: 4, date: "6 weeks ago", avatar: "https://i.pravatar.cc/96?img=32",
      quote: "Honest advice about what my hair could take, and a realistic upkeep plan. It has made my mornings genuinely easier."
    },
    {
      name: "Zarin Tasnim", area: "Gulshan 1", service: "Spa Day for Two",
      rating: 5, date: "3 months ago", avatar: "https://i.pravatar.cc/96?img=38",
      quote: "We booked it for my mother's birthday. Two therapists, one quiet room, and tea that appeared exactly when we needed it."
    }
  ];

  /* ------------------------------------------------------------------------
     Gallery & Instagram
     ------------------------------------------------------------------------ */
  var gallery = [
    { img: photo("photo-1521590832167-7bcbfaa6381f", 900, 1200), fallback: "/assets/img/fallback-salon.svg", caption: "The main floor, washed in late afternoon light", tag: "The salon", tall: true },
    { img: photo("photo-1610173827043-9db50e0d8ef9", 900, 1200, "faces"), fallback: "/assets/img/fallback-bridal.svg", caption: "Bridal Crown · red and gold, Gulshan", tag: "Bridal", tall: true },
    { img: photo("photo-1639162906614-0603b0ae95fd", 900, 700), fallback: "/assets/img/fallback-spa.svg", caption: "Aromatherapy ritual, room two", tag: "Spa" },
    { img: photo("photo-1610992015762-45dca7fa3a85", 900, 700), fallback: "/assets/img/fallback-nails.svg", caption: "Milk-pink gel, cuticle clean", tag: "Nails" },
    { img: photo("photo-1580618672591-eb180b1a973f", 900, 1200), fallback: "/assets/img/fallback-hair.svg", caption: "A blow-dry that holds in the humidity", tag: "Hair", tall: true },
    { img: photo("photo-1570172619644-dfd03ed5d881", 900, 700), fallback: "/assets/img/fallback-skin.svg", caption: "Radiance facial, step three", tag: "Skin" },
    { img: photo("photo-1600685890506-593fdf55949b", 900, 1200, "faces"), fallback: "/assets/img/fallback-bridal.svg", caption: "Reception look, before the stage", tag: "Bridal", tall: true },
    { img: photo("photo-1773688189414-7637b9b138e1", 900, 700, "faces"), fallback: "/assets/img/fallback-makeup.svg", caption: "Blush placed in daylight", tag: "Makeup" },
    { img: photo("photo-1599011176306-4a96f1516d4d", 900, 700), fallback: "/assets/img/fallback-barber.svg", caption: "Beard sculpt with a straight razor", tag: "Men" },
    { img: photo("photo-1544161515-4ab6ce6db874", 900, 1200), fallback: "/assets/img/fallback-spa.svg", caption: "Warm oil, slow pressure", tag: "Spa", tall: true },
    { img: photo("photo-1633681926022-84c23e8cb2d6", 900, 700), fallback: "/assets/img/fallback-salon.svg", caption: "Round mirrors and warm brass", tag: "The salon" },
    { img: photo("photo-1709477542149-f4e0e21d590b", 900, 700, "faces"), fallback: "/assets/img/fallback-makeup.svg", caption: "Soft glam before a reception", tag: "Makeup" }
  ];

  /* ------------------------------------------------------------------------
     Before / after slider (same frame, illustrative studio finish)
     ------------------------------------------------------------------------ */
  var transforms = [
    {
      img: photo("photo-1580618672591-eb180b1a973f", 1200, 800),
      fallback: "/assets/img/fallback-hair.svg",
      title: "Colour revival",
      meta: "Gloss & Global Colour · 3 hours", note: "Dull ends lifted, tone matched to skin."
    },
    {
      img: photo("photo-1570172619644-dfd03ed5d881", 1200, 800),
      fallback: "/assets/img/fallback-skin.svg",
      title: "Hydration lift",
      meta: "Hydra Glow Facial · 90 minutes", note: "Congestion cleared, barrier left calm."
    },
    {
      img: photo("photo-1607779097040-26e80aa78e66", 1200, 800),
      fallback: "/assets/img/fallback-nails.svg",
      title: "Mauve, refined",
      meta: "Gel Manicure · 45 minutes", note: "Shape corrected, cuticle line cleaned."
    }
  ];

  /* ------------------------------------------------------------------------
     Bridal comparison
     ------------------------------------------------------------------------ */
  var bridalCompare = {
    columns: ["Holud Radiance", "Bridal Crown", "Reception Icon", "Party Glam"],
    rows: [
      { label: "Makeup style", values: ["Holud glam", "Full bridal", "Reception", "Soft glam"] },
      { label: "Hair styling", values: ["Soft set", "Full updo", "Sculpted set", "Blow-dry"] },
      { label: "Saree or lehenga drape", values: ["Yes", "Yes", "Yes", "Optional"] },
      { label: "Skin prep facial", values: ["Radiance", "Radiance", "Radiance", "—"] },
      { label: "Manicure & pedicure", values: ["Paraffin", "Gel mani + pedi", "Gel mani", "Gel mani"] },
      { label: "Lashes", values: ["Strip lash", "Strip lash", "Extensions", "Strip lash"] },
      { label: "Trial session", values: ["Add-on", "Add-on", "Add-on", "—"] },
      { label: "Home visit", values: ["Available", "Available", "Available", "Available"] },
      { label: "Time at the salon", values: ["5 h 20 m", "7 h", "7 h 25 m", "3 h 45 m"] }
    ]
  };

  /* ------------------------------------------------------------------------
     Bridal portfolio
     ------------------------------------------------------------------------ */
  var bridalPortfolio = [
    { img: photo("photo-1610173827043-9db50e0d8ef9", 800, 1000, "faces"), fallback: "/assets/img/fallback-bridal.svg", caption: "Bridal Crown · red and gold", meta: "Gulshan, November 2025" },
    { img: photo("photo-1600685890506-593fdf55949b", 800, 1000, "faces"), fallback: "/assets/img/fallback-bridal.svg", caption: "Reception · veil and polki", meta: "Baridhara, February 2025" },
    { img: photo("photo-1684868268327-7e5590bcfbd6", 800, 1000, "faces"), fallback: "/assets/img/fallback-bridal.svg", caption: "Holud · marigold and gold", meta: "Banani, December 2024" },
    { img: photo("photo-1684868265714-fd2300637c23", 800, 1000, "faces"), fallback: "/assets/img/fallback-bridal.svg", caption: "Engagement · soft smoke", meta: "Dhanmondi, June 2025" },
    { img: photo("photo-1610047614301-13c63f00c032", 800, 1000, "faces"), fallback: "/assets/img/fallback-bridal.svg", caption: "Sangeet · red and gold sari", meta: "Gulshan, January 2026" },
    { img: photo("photo-1774814304885-bb5cc796a6c3", 800, 1000, "faces"), fallback: "/assets/img/fallback-bridal.svg", caption: "Trial · base built in daylight", meta: "The bridal suite" },
    { img: photo("photo-1617627143750-d86bc21e42bb", 800, 1000, "faces"), fallback: "/assets/img/fallback-bridal.svg", caption: "Mehendi · pink and orange", meta: "Uttara, March 2025" }
  ];

  var bridalFaqs = [
    { q: "When should I book my bridal package?", a: "Thirty days ahead is comfortable; 45 days unlocks the early-bird rate and gives us time for a trial. Peak season (November–February) fills six to eight weeks ahead, so start the conversation as soon as you have a date." },
    { q: "Is the trial session included?", a: "The trial is an optional 60-minute session at ৳3,000, adjusted against your final package if you book within fourteen days. We try two looks in daylight, settle the base and timeline, and write everything down." },
    { q: "Do you travel for the wedding day?", a: "Yes. Our team travels anywhere inside Dhaka, and to Chattogram, Sylhet and Cox's Bazar for an outstation fee. Tell us the venue and call time on WhatsApp and we will confirm travel, parking and an assistant." },
    { q: "Can you match my outfit and jewellery?", a: "Send photographs of the outfit, jewellery and venue lighting. We build the palette around the fabric and the gold tone rather than a trend, and bring two lip options to the trial." },
    { q: "Can my mother and sister book too?", a: "Of course. Family members can add individual makeup, hair or saree draping on the same day. We schedule them around you so nobody is sitting in a cape while you are being photographed." }
  ];

  /* ------------------------------------------------------------------------
     FAQ, hygiene and trust strip
     ------------------------------------------------------------------------ */
  var faqs = [
    {
      q: "Do I need to pay a deposit to book?",
      a: "No. Nothing is charged on this website. You send your request on WhatsApp, our team confirms the stylist and slot, and payment happens at the salon after your service."
    },
    {
      q: "What is your cancellation policy?",
      a: "Let us know at least 6 hours before a single service, or 48 hours before a bridal booking. Late cancellations and no-shows may be noted on your profile for future peak dates."
    },
    {
      q: "Can you come to my home?",
      a: "Yes, for hair, nails, makeup, threading, waxing and massage. Home service adds ৳500 inside our Gulshan, Banani, Baridhara, Dhanmondi and Uttara zones. Choose “At home” during booking and add your address."
    },
    {
      q: "How early should I book bridal?",
      a: "Thirty days is comfortable, and 45 days gives you the early-bird rate. Trial sessions are best done 2–3 weeks before the wedding, in daylight, with the outfit and jewellery you plan to wear."
    },
    {
      q: "What products do you use?",
      a: "We work with fragrance-free, barrier-friendly professional lines and patch-test colour and lash adhesive 24 hours ahead when needed. Tell us about allergies in the notes field and we will adjust."
    },
    {
      q: "Is the salon women-only?",
      a: "No. We have a separate men's grooming room and a private bridal suite. Our spa treatment rooms are private, and we can arrange a female therapist on request."
    },
    {
      q: "Is parking available?",
      a: "Yes, two spaces in front of the building on Road 11, and paid parking at Gulshan 1 Circle a two-minute walk away. The entrance is on the ground floor; the salon is one level up."
    }
  ];

  var hygiene = [
    { icon: "sparkles", title: "Single-use where it matters", text: "Files, buffers, lash strips and wax spatulas are single-use. Metal tools are sterilised in a hospital-grade autoclave." },
    { icon: "droplets", title: "Fresh linen, every guest", text: "Towels, sheets and gowns are changed between appointments and laundered in-house at 60°C." },
    { icon: "wind", title: "Air that moves", text: "HEPA filtration in the spa and bridal suite, with a full air exchange between treatment rooms." },
    { icon: "leaf", title: "Quiet, considered products", text: "We favour unscented, cruelty-free professional lines and patch-test colour and adhesive when needed." }
  ];

  var trust = [
    "Est. 2016 · Gulshan 1",
    "4.9 from 1,200+ visits",
    "Female therapists on request",
    "Autoclave-sterilised tools",
    "Home service across Dhaka",
    "Bridal suite & private spa rooms"
  ];

  /* ------------------------------------------------------------------------ */
  window.DATA = {
    categories: categories,
    services: services,
    packages: packages,
    memberships: memberships,
    stylists: stylists,
    offers: offers,
    reviews: reviews,
    gallery: gallery,
    transforms: transforms,
    bridalCompare: bridalCompare,
    bridalPortfolio: bridalPortfolio,
    bridalFaqs: bridalFaqs,
    faqs: faqs,
    hygiene: hygiene,
    trust: trust
  };
})();
