// ============================================================
//  EDIT THIS FILE to customize the app — no other code needed.
// ============================================================
window.WEDDING = {
  names: ["Toni", "Matthew"],
  hashtag: "#ToniAndMatthewInKeyWest",
  location: "Key West, Florida",
  // ISO date/time of the ceremony (used for the countdown)
  date: "2026-12-11T17:00:00-05:00",
  welcome: "Welcome to our Key West wedding! Explore the schedule, snap photos in the booth, test your knowledge, and hunt for treasure around the island.",

  // Drop your photos in /assets and set the filenames here.
  // (If a file is missing the app shows a tropical placeholder.)
  couplePhoto: "assets/couple.jpg",

  // ---------- EVENTS ----------
  // start: ISO time, place + address (address opens in Apple Maps)
  events: [
    { title: "Arrivals & Welcome Drinks", start: "2026-12-10T18:00:00-05:00", end: "2026-12-10T20:30:00-05:00",
      place: "TBD", address: "Key West, FL", icon: "🍹", noMap: true,
      notes: "Settle in and say hello. Casual island attire. (Place to be announced.)" },
    { title: "Wedding Ceremony", start: "2026-12-11T17:00:00-05:00", end: "2026-12-11T18:00:00-05:00",
      place: "Smathers Beach — Entrance 8", address: "S Roosevelt Blvd, Key West, FL",
      mapQuery: "Smathers Beach Entrance 8, Key West, FL", icon: "💍",
      notes: "5:00 PM at Entrance 8. Beach formal, barefoot encouraged. Sunset is around 5:40 PM. Photos follow the ceremony." },
    { title: "Wedding Dinner at Martin's", start: "2026-12-11T18:30:00-05:00", end: "2026-12-11T22:30:00-05:00",
      place: "Martin's", address: "917 Duval St, Key West, FL 33040",
      mapQuery: "Martin's 917 Duval St, Key West, FL 33040", icon: "🥂",
      notes: "Dinner right after the ceremony and pictures. Time is approximate." },
    { title: "Free Day on the Island", start: "2026-12-12T09:00:00-05:00", end: "2026-12-12T17:00:00-05:00",
      icon: "🌴", noMap: true,
      notes: "Explore Key West! Add your own plans below so everyone can see what you're up to." },
    { title: "Scavenger Hunt", start: "2026-12-12T18:00:00-05:00", end: "2026-12-12T21:00:00-05:00",
      icon: "🧭", noMap: true,
      notes: "Your assignments are revealed at 6:00 PM in the app. No peeking!" },
    { title: "Farewell Brunch", start: "2026-12-13T10:30:00-05:00", end: "2026-12-13T12:30:00-05:00",
      place: "TBD", address: "Key West, FL", icon: "🥐", noMap: true,
      notes: "Last hugs and mimosas. (Place to be announced.)" }
  ],

  // ---------- MAP ----------
  // lat/lng are APPROXIMATE for now — send exact pins/addresses and we'll fix them.
  // cat: "wedding" | "eat" | "stay" | "hunt" | "info"
  mapCenter: [24.5535, -81.7900],
  places: [
    { name: "Wedding Ceremony — Smathers Beach, Entrance 8", cat: "wedding", lat: 24.5512, lng: -81.7730,
      note: "Fri Dec 11, 5:00 PM. Use beach access #8 off S Roosevelt Blvd.",
      mapQuery: "Smathers Beach Entrance 8, Key West, FL", approx: true },
    { name: "Martin's (Wedding Dinner)", cat: "eat", lat: 24.5519, lng: -81.8003,
      note: "917 Duval St, Key West, FL 33040. Dinner after the ceremony and pictures.",
      mapQuery: "Martin's 917 Duval St, Key West, FL 33040" },
    { name: "Key West Airport (EYW)", cat: "info", lat: 24.5561, lng: -81.7596,
      note: "Fly in here. Taxis, rideshares and rentals are right outside.", mapQuery: "Key West International Airport" },
    { name: "Mallory Square", cat: "hunt", lat: 24.5597, lng: -81.8078,
      note: "Nightly sunset celebration at the harbor.", mapQuery: "Mallory Square, Key West" },
    { name: "Southernmost Point", cat: "hunt", lat: 24.5466, lng: -81.7976,
      note: "The big painted buoy. 90 miles to Cuba!", mapQuery: "Southernmost Point Buoy, Key West" },
    { name: "Hemingway Home", cat: "hunt", lat: 24.5509, lng: -81.8007,
      note: "Home of the six-toed cats.", mapQuery: "Ernest Hemingway Home and Museum, Key West" }
    // WHERE EVERYONE IS STAYING — add one per lodging, for example:
    // { name: "Hotel / rental name (Guest names)", cat: "stay", lat: 24.55, lng: -81.80,
    //   note: "123 Example St — rooms for the Smith family", mapQuery: "123 Example St, Key West, FL" },
  ],
  // Handy tips shown under the map
  info: [
    "Key West is small: most of Old Town is walkable or an easy bike ride.",
    "The ceremony is on the beach at 5:00 PM and sunset is around 5:40 PM — bring a light layer for after dark.",
    "Dinner at Martin's is on Duval Street, a short ride from Smathers Beach."
  ],

  // ---------- PHOTO BOOTH ----------
  // The booth stays locked until this moment (Key West time) — guests see a countdown.
  boothOpensAt: "2026-12-11T00:00:00-05:00",
  // The scavenger hunt stays hidden ("No peeking!") until this moment (Key West time).
  huntOpensAt: "2026-12-12T18:00:00-05:00",
  propSets: [
    { name: "Wedding", props: ["👰","🤵","💍","💐","🥂","🍾","🎂","💒","🕊️","👑","🎩","🎀","💃","🕺","❤️","🤍"],
      banners: ["Just Married!", "Toni + Matthew", "Team Toni", "Team Matthew", "Cheers!", "Here Comes the Bride"] },
    { name: "Step Brothers", props: ["🛏️","🥁","🚁","🍷","🕶️","🎤","🎸","🥋","🏀","🧑‍🎤"],
      banners: ["Prestige Worldwide", "Catalina Wine Mixer", "Did we just become best friends?", "Step Brothers"] },
    { name: "Silly", props: ["🥸","🤪","😎","🦄","🍕","🎭","🤡","🦩","🥥","🍹","🌴","🐚"],
      banners: ["Island Time", "No Shoes No Problem", "Cheers!"] }
  ],

  // ---------- QUIZZES ----------
  quizzes: [
    { id: "us", title: "How Well Do You Know Us?", icon: "💑", points: 10, questions: [
      { q: "Where did Toni and I first meet?", options: ["At a bar","Through friends","Online","On vacation"], a: 1 },
      { q: "Toni's go-to drink order?", options: ["Margarita","Old Fashioned","Beer","Rum punch"], a: 3 },
      { q: "Who said 'I love you' first?", options: ["Toni","Me","Same time","The dog"], a: 0 },
      { q: "Our dream honeymoon spot?", options: ["Paris","Bora Bora","Key West","Italy"], a: 2 }
    ]},
    { id: "kw", title: "Key West Trivia", icon: "🌴", points: 10, questions: [
      { q: "How many miles from Key West to Cuba?", options: ["90","250","400","15"], a: 0 },
      { q: "Which author famously lived in Key West?", options: ["Hemingway","Twain","Steinbeck","Fitzgerald"], a: 0 },
      { q: "What animal famously roams Key West streets?", options: ["Roosters & chickens","Llamas","Goats","Peacocks"], a: 0 },
      { q: "Mile Marker 0 is on which street?", options: ["Duval","Whitehead","Fleming","Truman"], a: 1 }
    ]}
  ],

  // ---------- CHALLENGES ----------
  // Guests tap to mark done and earn points (honor system).
  challenges: [
    { id: "c1", title: "Dance with the couple", points: 20, icon: "💃" },
    { id: "c2", title: "Get a selfie with someone you just met", points: 15, icon: "🤳" },
    { id: "c3", title: "Make a toast in a funny accent", points: 25, icon: "🥂" },
    { id: "c4", title: "Teach a stranger a dance move", points: 15, icon: "🕺" },
    { id: "c5", title: "Hug someone from the other side's family", points: 10, icon: "🤗" },
    { id: "c6", title: "Photo booth with 5+ people", points: 20, icon: "📸" },
    { id: "c7", title: "Write a wish for the couple on the guest board", points: 10, icon: "✍️" }
  ],

  // ---------- SCAVENGER HUNT ----------
  // type "photo": guest snaps a photo as proof.
  // type "code":  guest enters a secret word found at the spot (set code).
  hunt: {
    intro: "Follow the clues around Key West! Everyone gets the same hunt but in a different order. Solve each one as it unlocks. Some need a photo as proof, some need a secret word you'll find at the spot.",
    clues: [
      { id: "h1", title: "The Southernmost Point", type: "photo", points: 20,
        clue: "Start where the continental U.S. ends. A giant painted buoy marks the spot — 90 miles to Cuba!",
        hint: "Corner of South St & Whitehead St." },
      { id: "h2", title: "Chicken Crossing", type: "photo", points: 15,
        clue: "The island's unofficial mascots strut freely. Find one and get a photo with it.",
        hint: "Look near any Old Town corner." },
      { id: "h3", title: "Hemingway's Hideout", type: "code", code: "polydactyl", points: 25,
        clue: "A famous writer's home is guarded by cats with extra toes. What's the word for those toes? (Ask the tour guide!)",
        hint: "Starts with 'poly...'" },
      { id: "h4", title: "Sunset Celebration", type: "photo", points: 20,
        clue: "Every evening the whole island gathers at the harbor to applaud the sky. Capture the show.",
        hint: "Mallory Square, about an hour before sundown." },
      { id: "h5", title: "The Final Treasure", type: "code", final: true, code: "forever", points: 30,
        clue: "Find the couple at the reception — they'll whisper the final secret word to you.",
        hint: "Ask Toni!" }
    ]
  }
};
