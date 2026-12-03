// ============================================================
//  EDIT THIS FILE to customize the app — no other code needed.
// ============================================================
window.WEDDING = {
  names: ["Tony", "Your Name"],          // <-- put your name here
  hashtag: "#TonyAndMeInKeyWest",
  location: "Key West, Florida",
  // ISO date/time of the ceremony (used for the countdown)
  date: "2027-04-10T17:00:00-04:00",
  welcome: "Welcome to our Key West wedding! Explore the schedule, snap photos in the booth, test your knowledge, and hunt for treasure around the island.",

  // Drop your photos in /assets and set the filenames here.
  // (If a file is missing the app shows a tropical placeholder.)
  couplePhoto: "assets/couple.jpg",

  // ---------- EVENTS ----------
  // start: ISO time, place + address (address opens in Apple Maps)
  events: [
    { title: "Welcome Sunset Cocktails", start: "2027-04-09T18:00:00-04:00", end: "2027-04-09T20:30:00-04:00",
      place: "Mallory Square", address: "1 Whitehead St, Key West, FL", icon: "🍹",
      notes: "Casual island attire. Watch the sunset with us!" },
    { title: "Wedding Ceremony", start: "2027-04-10T17:00:00-04:00", end: "2027-04-10T18:00:00-04:00",
      place: "Smathers Beach — Entrance 8", address: "S Roosevelt Blvd, Key West, FL",
      mapQuery: "Smathers Beach Entrance 8, Key West, FL", icon: "💍",
      notes: "5:00 PM at Entrance 8. Beach formal, barefoot encouraged. Photos follow the ceremony." },
    { title: "Wedding Dinner at Martin's", start: "2027-04-10T18:30:00-04:00", end: "2027-04-10T22:30:00-04:00",
      place: "Martin's", address: "917 Duval St, Key West, FL 33040",
      mapQuery: "Martin's 917 Duval St, Key West, FL 33040", icon: "🥂",
      notes: "Dinner right after the ceremony and pictures. Time is approximate." },
    { title: "Farewell Brunch", start: "2027-04-11T10:30:00-04:00", end: "2027-04-11T12:30:00-04:00",
      place: "Brunch Spot (TBD)", address: "Duval St, Key West, FL", icon: "🥐",
      notes: "Last hugs and mimosas." }
  ],

  // ---------- PHOTO BOOTH ----------
  stickers: ["🕶️","🌺","🦩","🥥","🍹","👑","💍","🌴","🐚","⚓","🎩","🎀","🍋","🐠","🦀","💐","🥂","❤️","⭐","🎉"],
  banners: ["Just Married!", "Key West Wedding", "Cheers!", "Island Time", "Kiss the Bride"],

  // ---------- QUIZZES ----------
  quizzes: [
    { id: "us", title: "How Well Do You Know Us?", icon: "💑", points: 10, questions: [
      { q: "Where did Tony and I first meet?", options: ["At a bar","Through friends","Online","On vacation"], a: 1 },
      { q: "Tony's go-to drink order?", options: ["Margarita","Old Fashioned","Beer","Rum punch"], a: 3 },
      { q: "Who said 'I love you' first?", options: ["Tony","Me","Same time","The dog"], a: 0 },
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
    intro: "Follow the clues around Key West! Solve each one in order. Some need a photo as proof, some need a secret word you'll find at the spot.",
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
      { id: "h5", title: "The Final Treasure", type: "code", code: "forever", points: 30,
        clue: "Find the couple at the reception — they'll whisper the final secret word to you.",
        hint: "Ask Tony!" }
    ]
  }
};
