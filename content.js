/* ==========================================================================
   YOUR CONTENT. This is the only file you need to edit.
   Change the text between the quotes, save, and refresh the page.
   ========================================================================== */

window.PORTFOLIO = {

  /* 1. CONTACT ------------------------------------------------------------
     Leave a value as "" and the site shows a clearly labelled placeholder. */
  contact: {
    email:     "",   // "name@gmail.com"
    whatsapp:  "",   // country code + number, digits only: "91XXXXXXXXXX"
    linkedin:  "",   // "https://www.linkedin.com/in/your-name"
    instagram: ""    // "https://www.instagram.com/your-name"
  },

  /* 2. AVAILABILITY --------------------------------------------------------
     Set open to false when you are booked. It updates everywhere.          */
  availability: {
    open: true,
    openText:   "Open for Freelance Projects",
    closedText: "Currently booked"
  },

  /* 3. SHOWREEL ------------------------------------------------------------
     video can be a file in assets/videos, a YouTube link or a Vimeo link.  */
  showreel: {
    video:  "assets/videos/showreel-placeholder.mp4",
    poster: "assets/images/showreel-poster.jpg"
  },

  /* 4. PHOTO ---------------------------------------------------------------
     Portrait shape works best (4:5), for example "assets/images/me.jpg".   */
  photo: "",

  /* 5. PROJECT CATEGORIES (the filter buttons) ---------------------------- */
  categories: [
    "Product Advertisements",
    "Motion Graphics",
    "Social Media Reels",
    "UGC Video Editing",
    "Promotional Videos",
    "Graphic Design"
  ],

  /* 6. PROJECTS ------------------------------------------------------------
     To add one: copy a block from { to }, paste it, and change the values.
     The gallery lays itself out around whatever shapes you give it.

     id        short name for the link, lowercase with dashes, no repeats
     title     project name
     category  must match one of the categories above
     shape     "16:9", "9:16", "4:5" or "1:1"
     thumb     the still image shown in the gallery
     preview   short silent mp4 for hover scrubbing (optional)
     video     full video: an mp4 file, a YouTube link or a Vimeo link
     images    for design work, a list of images instead of a video
     text      one or two sentences about the project
     tools     software used
     sample    delete this line when the project is your own work           */
  projects: [
    {
      id: "fragrance-film",
      title: "Fragrance Film",
      category: "Product Advertisements",
      shape: "16:9",
      thumb:   "assets/images/fragrance-film.jpg",
      preview: "assets/videos/fragrance-film.mp4",
      video:   "assets/videos/fragrance-film.mp4",
      text: "Describe the brief, what you made and what you were responsible for.",
      tools: ["After Effects", "Premiere Pro"],
      sample: true
    },
    {
      id: "cold-drink-reel",
      title: "Cold Drink Reel",
      category: "Social Media Reels",
      shape: "9:16",
      thumb:   "assets/images/cold-drink-reel.jpg",
      preview: "assets/videos/cold-drink-reel.mp4",
      video:   "assets/videos/cold-drink-reel.mp4",
      text: "Describe the brief, what you made and what you were responsible for.",
      tools: ["CapCut", "After Effects"],
      sample: true
    },
    {
      id: "kinetic-type",
      title: "Kinetic Type Study",
      category: "Motion Graphics",
      shape: "16:9",
      thumb:   "assets/images/kinetic-type.jpg",
      preview: "assets/videos/kinetic-type.mp4",
      video:   "assets/videos/kinetic-type.mp4",
      text: "Describe the idea behind the piece and how you animated it.",
      tools: ["After Effects"],
      sample: true
    },
    {
      id: "headphone-spot",
      title: "Headphone Spot",
      category: "Product Advertisements",
      shape: "16:9",
      thumb:   "assets/images/headphone-spot.jpg",
      preview: "assets/videos/headphone-spot.mp4",
      video:   "assets/videos/headphone-spot.mp4",
      text: "Describe the brief, what you made and what you were responsible for.",
      tools: ["After Effects", "Premiere Pro"],
      sample: true
    },
    {
      id: "desert-travel-reel",
      title: "Desert Travel Reel",
      category: "Social Media Reels",
      shape: "9:16",
      thumb:   "assets/images/desert-travel-reel.jpg",
      preview: "assets/videos/desert-travel-reel.mp4",
      video:   "assets/videos/desert-travel-reel.mp4",
      text: "Describe the brief, what you made and what you were responsible for.",
      tools: ["DaVinci Resolve"],
      sample: true
    },
    {
      id: "night-event-promo",
      title: "Night Event Promo",
      category: "Promotional Videos",
      shape: "16:9",
      thumb:   "assets/images/night-event-promo.jpg",
      preview: "assets/videos/night-event-promo.mp4",
      video:   "assets/videos/night-event-promo.mp4",
      text: "Describe the event, the edit and where the film ran.",
      tools: ["Premiere Pro", "After Effects"],
      sample: true
    },
    {
      id: "liquid-loop",
      title: "Liquid Loop",
      category: "Motion Graphics",
      shape: "16:9",
      thumb:   "assets/images/liquid-loop.jpg",
      preview: "assets/videos/liquid-loop.mp4",
      video:   "assets/videos/liquid-loop.mp4",
      text: "Describe the idea behind the piece and how you animated it.",
      tools: ["After Effects"],
      sample: true
    },
    {
      id: "poster-set",
      title: "Four Poster Set",
      category: "Graphic Design",
      shape: "4:5",
      thumb:  "assets/images/poster-set.jpg",
      images: ["assets/images/poster-set.jpg"],
      text: "Describe the campaign and the design decisions you made.",
      tools: ["Photoshop"],
      sample: true
    },
    {
      id: "skincare-ugc",
      title: "Skincare UGC",
      category: "UGC Video Editing",
      shape: "9:16",
      thumb:   "assets/images/skincare-ugc.jpg",
      preview: "assets/videos/skincare-ugc.mp4",
      video:   "assets/videos/skincare-ugc.mp4",
      text: "Describe the creator footage you were given and how you shaped it.",
      tools: ["CapCut", "Premiere Pro"],
      sample: true
    },
    {
      id: "social-ad-set",
      title: "Social Ad Set",
      category: "Graphic Design",
      shape: "16:9",
      thumb:  "assets/images/social-ad-set.jpg",
      images: ["assets/images/social-ad-set.jpg"],
      text: "Describe the campaign and the design decisions you made.",
      tools: ["Photoshop"],
      sample: true
    }
  ]
};
