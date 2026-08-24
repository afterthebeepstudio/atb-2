/* ============================================================
   AFTER THE BEEP STUDIO — SITE DATA
   ------------------------------------------------------------
   This is the ONE file to edit when prices, packages, or
   add-ons change. Every page (services, add-ons, booking)
   reads from this file, so an edit here updates the whole site.
   ============================================================ */

const SITE_DATA = {
  brand: {
    name: "After the Beep Studio",
    tagline: "Some calls are worth keeping. Better yet, on video.",
    instagram: "@afterthebeepstudio.ca",
    instagramUrl: "https://www.instagram.com/afterthebeepstudio.ca/",
    email: "hello@afterthebeepstudio.ca", // EDIT ME — set your real inbox
    phoneDisplay: "(647) 000-0000", // EDIT ME
    serviceArea: "Toronto & the GTA",
  },

  // Core rental packages. "priceLabel" is what's shown; "priceValue" (CAD)
  // drives the booking calculator. Update both together.
  packages: [
    {
      id: "booth",
      name: "The Phone Booth",
      subtitle: "Package 1 — Immersive",
      priceLabel: "from $650",
      priceValue: 650,
      description:
        "A fully dressed phone booth moment — custom backdrop, hand-painted details, and dried floral styling around the base. The most photographed corner of the room.",
      includes: [
        "Immersive backdrop, paint & dried floral styling",
        "Vintage handset, fully wired and ready to ring",
        "On-site setup & breakdown",
        "Filming of your welcome / instruction message",
        "Branded video & voice edit of every message",
      ],
      badge: "Most immersive",
    },
    {
      id: "backdrop",
      name: "The Simple Backdrop",
      subtitle: "Package 2 — Classic",
      priceLabel: "from $500",
      priceValue: 500,
      description:
        "A clean backdrop, a clear instruction card, and a little floral detail — all the charm, none of the fuss.",
      includes: [
        "Backdrop with floral accent styling",
        "Printed instruction card",
        "On-site setup & breakdown",
        "Filming of your welcome / instruction message",
        "Branded video & voice edit of every message",
      ],
      badge: "Fan favourite",
    },
    {
      id: "table",
      name: "The Tabletop",
      subtitle: "Package 3 — Minimal",
      priceLabel: "from $400",
      priceValue: 400,
      description:
        "A simple table, an instruction card, and warm neon glow. Easy to tuck into any corner of your venue.",
      includes: [
        "Table setup with neon accent light",
        "Printed instruction card",
        "On-site setup & breakdown",
        "Filming of your welcome / instruction message",
        "Branded video & voice edit of every message",
      ],
      badge: null,
    },
    {
      id: "self-service",
      name: "Self-Service Line",
      subtitle: "No staff on site",
      priceLabel: "from $390",
      priceValue: 390,
      description:
        "Just the machine, ready to go — perfect if you've got a friend or family member happy to keep an eye on it. Our lowest-cost way to still catch every voice.",
      includes: [
        "Machine delivered fully set up",
        "Printed instructions for guests",
        "Branded voice edit of every message",
        "Pickup after your event",
      ],
      badge: "Best value",
    },
  ],

  // Add-ons — mirror the structure of a typical guestbook studio's
  // add-on menu, adapted to this brand. Prices are CAD placeholders —
  // update to match your real costs before launch.
  addons: [
    {
      id: "onsite-assistance",
      name: "On-Site Assistance",
      price: 120,
      description:
        "One of us stays for the first two hours to help guests find their moment, keep the line moving, and make sure the VIPs get their message in.",
    },
    {
      id: "same-day-edit",
      name: "Same-Day Edit",
      price: 250,
      description:
        "Skip the wait — get a highlight reel of the night's best messages cut and delivered before you've even left the venue.",
    },
    {
      id: "virtual-line",
      name: "Virtual Guestbook Line",
      price: 100,
      description:
        "Can't make it in person? Guests who couldn't attend can call in and leave a message from anywhere, folded right into your final edit.",
    },
    {
      id: "signage-a4",
      name: "Custom Instruction Signage (A4)",
      price: 15,
      description: "A branded, personalized instruction card sized for tabletop display.",
    },
    {
      id: "signage-a2",
      name: "Custom Instruction Signage (A2)",
      price: 35,
      description: "A larger standing sign for booth setups — same custom design, bigger presence.",
    },
    {
      id: "premium-book",
      name: "Premium Keepsake Video Book",
      price: 140,
      description:
        "A printed, hardbound keepsake with your names and date — flip through stills from every message, a physical piece to keep on the shelf.",
    },
    {
      id: "usb-keepsake",
      name: "Wooden USB Keepsake",
      price: 25,
      description:
        "Every message, unedited and edited, delivered on a custom-engraved wooden USB drive.",
    },
  ],

  // Simple flat hourly add-on for machine-only rental time beyond the
  // package base (kept from your original rate card).
  extraHours: {
    label: "Extra hour of coverage",
    price: 100,
  },

  // Deposit required to hold a date. Balance due before/at the event —
  // adjust to your policy.
  depositRate: 0.3, // 30% deposit
};

// Make available to non-module scripts
if (typeof window !== "undefined") window.SITE_DATA = SITE_DATA;
