// ============================================================
//  EDIT THIS FILE to customize the app — no other code needed.
// ============================================================
window.WEDDING = {
  names: ["Toni", "Matthew"],
  hashtag: "#KeyWestKeywells",
  location: "Key West, Florida",
  // ISO date/time of the ceremony (used for the countdown)
  date: "2026-12-11T17:00:00-05:00",
  welcome: "Welcome to our Key West wedding! Explore the schedule, snap photos in the booth, test your knowledge, and hunt for treasure around the island.",

  // Drop your photos in /assets and set the filenames here.
  // (If a file is missing the app shows a tropical placeholder.)
  couplePhoto: "assets/couple.jpg",
  // Cover collage (5 photos, in this order: big portrait, top, wide, square, small). Add/replace files in /assets.
  collage: ["assets/collage-1.jpg", "assets/collage-2.jpg", "assets/collage-3.jpg", "assets/collage-4.jpg", "assets/collage-5.jpg"],

  // Our songs. Paste each song's direct share link (Share > Copy Link in the music app) into apple / spotify / youtube.
  // Any link left blank falls back to a search for the song. Audio isn't bundled (copyrighted); to play a file you
  // have the rights to, drop it in /assets and set file: "assets/song.mp3".
  songs: [
    { group: "Wedding moments", role: "Our aisle song", title: "Best Day Ever", from: "SpongeBob SquarePants", query: "Best Day Ever SpongeBob SquarePants",
      apple: "https://music.apple.com/us/album/the-best-day-ever-with-sandy-mr-krabs-plankton-patrick/323049082?i=323049174", spotify: "", youtube: "", file: "" },
    { group: "Wedding moments", role: "Our first dance", title: "You Are the Best Thing", from: "Ray LaMontagne", query: "You Are the Best Thing Ray LaMontagne",
      apple: "https://music.apple.com/us/album/you-are-the-best-thing/311130634?i=311130635", spotify: "", youtube: "", file: "" },
    { group: "Wedding moments", role: "Matthew's walk song", title: "F.U.N. Song", from: "SpongeBob SquarePants", query: "F.U.N. Song SpongeBob SquarePants",
      apple: "https://music.apple.com/us/album/f-u-n-song/323049082?i=323049099", spotify: "", youtube: "", file: "" },
    { group: "SpongeBob soundtrack", role: "On the playlist", title: "Stadium Rave", from: "SpongeBob SquarePants", query: "Stadium Rave SpongeBob SquarePants",
      apple: "https://music.apple.com/us/album/stadium-rave/323049082?i=323049172", spotify: "", youtube: "", file: "" },
    { group: "SpongeBob soundtrack", role: "On the playlist", title: "Goofy Goober Rock", from: "SpongeBob SquarePants", query: "Goofy Goober Rock SpongeBob SquarePants",
      apple: "https://music.apple.com/us/album/goofy-goober-rock/323049082?i=323049173", spotify: "", youtube: "", file: "" },
    { group: "More songs", role: "On the playlist", title: "You're My Best Friend", from: "", query: "You're My Best Friend",
      apple: "https://music.apple.com/us/album/youre-my-best-friend/6781024026?i=6781024428", spotify: "", youtube: "", file: "" },
    { group: "More songs", role: "On the playlist", title: "Islands in the Stream", from: "", query: "Islands in the Stream",
      apple: "https://music.apple.com/us/album/islands-in-the-stream/282883573?i=282883594", spotify: "", youtube: "", file: "" }
  ],

  // ---------- APP TOUR (shown the first time someone opens the app; add/remove steps freely) ----------
  tour: [
    { icon: "💍", title: "Welcome to Keywell Wedding!", text: "Your guide to Toni & Matthew's Key West wedding weekend, Dec 10–13. Here's a quick look around." },
    { icon: "👋", title: "Add your name", text: "On the Home screen, type your name so we can keep your score and your photos. You can change it any time." },
    { icon: "📅", title: "Schedule & Map", text: "See every event with Apple Maps and Google Maps buttons. Add your own plans too. The Map shows the ceremony, dinners and where everyone is staying.", go: "events", goLabel: "See the schedule" },
    { icon: "📸", title: "Photo Booth", text: "Open all weekend! Take a photo with wedding, Step Brothers, Key West and SpongeBob props and quote bubbles, then save it right to your phone. Tap a prop to resize or remove it.", go: "booth", goLabel: "Try the booth" },
    { icon: "🎯", title: "Quizzes & challenges", text: "Earn party points and badges for quizzes and fun challenges all weekend.", go: "play", goLabel: "Start playing" },
    { icon: "🧭", title: "The scavenger hunt", text: "It stays hidden until Saturday, Dec 12 at 6:00 PM. No peeking! Every clue needs a photo as proof, and it's scored separately from party points." },
    { icon: "🍹", title: "Buy us a drink?", text: "Tap the 🍹 button on Home to show a Venmo or Cash App QR code. Show it to a stranger and see what happens!" },
    { icon: "📲", title: "Add it to your Home Screen", text: "On iPhone, tap the Share button ⬆️ in Safari, then Add to Home Screen. It'll open like a real app, even with spotty island signal." }
  ],

  // ---------- BUY US A DRINK ----------
  // Guests show these QR codes to strangers (part of the fun!). Tapping a button opens the payment app.
  tips: [
    { name: "Venmo", handle: "@KeyWestKeywells", url: "https://venmo.com/u/KeyWestKeywells", qr: "assets/qr-venmo.jpg", color: "#3d95ce" },
    { name: "Cash App", handle: "$KeyWestKeywells", url: "https://cash.app/$KeyWestKeywells", qr: "assets/qr-cashapp.jpg", color: "#00c244" }
  ],

  // ---------- EVENTS ----------
  // start: ISO time, place + address (address opens in Apple Maps)
  events: [
    { title: "Arrivals & Welcome Drinks", start: "2026-12-10T18:00:00-05:00", end: "2026-12-10T20:30:00-05:00",
      place: "TBD", address: "Key West, FL", icon: "🍹", noMap: true,
      notes: "Settle in and say hello. Casual island attire. (Place to be announced.)" },
    { title: "Wedding Ceremony", start: "2026-12-11T17:00:00-05:00", end: "2026-12-11T18:00:00-05:00",
      place: "Smathers Beach — Entrance 8", address: "S Roosevelt Blvd, Key West, FL",
      mapQuery: "Wedding Beach Entrance, Key West, FL", ll: [24.552128, -81.7697861], icon: "💍",
      notes: "5:00 PM at Entrance 8. Beach formal, barefoot encouraged. Sunset is around 5:40 PM. Photos follow the ceremony." },
    { title: "Wedding Dinner at Martin's", start: "2026-12-11T18:30:00-05:00", end: "2026-12-11T22:30:00-05:00",
      place: "Martin's", address: "917 Duval St, Key West, FL 33040",
      mapQuery: "Martin's 917 Duval St, Key West, FL 33040", icon: "🥂",
      notes: "Dinner right after the ceremony and pictures. Time is approximate." },
    { title: "Free Day on the Island", start: "2026-12-12T09:00:00-05:00", end: "2026-12-12T17:00:00-05:00",
      icon: "🌴", noMap: true,
      notes: "Explore Key West! Add your own plans below so everyone can see what you're up to." },
    { title: "Kayak Tour (optional)", start: "2026-12-12T10:15:00-05:00", end: "2026-12-12T16:00:00-05:00",
      place: "Sunset Watersports", address: "201 William St, Key West, FL 33040",
      mapQuery: "Sunset Watersports 201 William St, Key West, FL 33040", icon: "🛶",
      notes: "For those who signed up! Check-in 10:15 AM, departs 11:00 AM, about a 5 hour trip. Guided kayak tour through the mangrove sanctuary, lunch, draft beer & wine, and a stop at the sandbar. Back around 4:00 PM." },
    { title: "Dinner at Alonzo's Oyster Bar", start: "2026-12-12T18:45:00-05:00", end: "2026-12-12T20:00:00-05:00",
      place: "Alonzo's Oyster Bar", address: "700 Front St, Key West, FL 33040",
      mapQuery: "Alonzo's Oyster Bar, Key West, FL", ll: [24.5615704, -81.8035128], icon: "🦪",
      notes: "Reservation for 11 at 6:45 PM, outdoor seating, at the Historic Seaport. Nice and close to the boat parade." },
    { title: "Scavenger Hunt", start: "2026-12-12T18:00:00-05:00", end: "2026-12-12T22:00:00-05:00",
      icon: "🧭", noMap: true,
      notes: "Your assignments are revealed in the app at 6:00 PM, on the way to dinner. It starts at the Historic Seaport and works its way over toward Duval Street. No peeking! (Cutoff time to be announced.)" },
    { title: "Lighted Boat Parade", start: "2026-12-12T20:00:00-05:00", end: "2026-12-12T21:30:00-05:00",
      place: "Historic Seaport (Schooner Wharf Bar)", address: "202 William St, Key West, FL 33040",
      mapQuery: "Schooner Wharf Bar, Key West, FL", icon: "⛵",
      notes: "35th Annual Lighted Boat Parade at 8:00 PM along the Historic Seaport. Steel drum music starts at 6:00 PM. Best viewing is right by the harbor, steps from dinner." },
    { title: "Party on Duval Street", start: "2026-12-12T21:30:00-05:00", end: "2026-12-12T23:59:00-05:00",
      place: "Duval Street", address: "Duval St, Key West, FL 33040",
      mapQuery: "Duval Street, Key West, FL", icon: "🎉",
      notes: "After the parade, let's party on Duval! (Time to be announced.)" },
    { title: "Farewell Brunch", start: "2026-12-13T10:30:00-05:00", end: "2026-12-13T12:30:00-05:00",
      place: "TBD", address: "Key West, FL", icon: "🥐", noMap: true,
      notes: "Last hugs and mimosas. (Place to be announced.)" }
  ],

  // ---------- MAP ----------
  // lat/lng are APPROXIMATE for now — send exact pins/addresses and we'll fix them.
  // cat: "wedding" | "eat" | "stay" | "hunt" | "info"
  mapCenter: [24.5510, -81.7900],
  places: [
    { name: "Wedding Ceremony — Smathers Beach, Entrance 8", cat: "wedding", lat: 24.552128, lng: -81.7697861,
      note: "Fri Dec 11, 5:00 PM. Use beach access #8 off S Roosevelt Blvd.",
      mapQuery: "Wedding Beach Entrance, Key West, FL", ll: [24.552128, -81.7697861] },
    { name: "Martin's (Wedding Dinner)", cat: "eat", lat: 24.5501, lng: -81.7995, approx: true,
      note: "917 Duval St, Key West, FL 33040. Dinner after the ceremony and pictures.",
      mapQuery: "Martin's 917 Duval St, Key West, FL 33040" },
    { name: "Alonzo's Oyster Bar (Saturday dinner)", cat: "eat", lat: 24.5615704, lng: -81.8035128,
      note: "700 Front St, Key West, FL 33040. Sat Dec 12, 6:45 PM, party of 11, outdoor seating, at the Historic Seaport.",
      mapQuery: "Alonzo's Oyster Bar, Key West, FL", ll: [24.5615704, -81.8035128] },
    { name: "Lighted Boat Parade (Historic Seaport)", cat: "info",
      note: "Sat Dec 12 at 8:00 PM. Best viewing at the harbor by Schooner Wharf Bar, a short walk from dinner.", mapQuery: "Schooner Wharf Bar, Key West, FL" },
    { name: "Where Toni & Matthew are staying", cat: "stay", lat: 24.5487, lng: -81.7997, approx: true,
      note: "1102 Duval St, Key West, FL 33040. The girls get ready here before the ceremony.",
      mapQuery: "1102 Duval St, Key West, FL 33040" },
    { name: "Grandma Jenny & Papa Rich", cat: "stay", lat: 24.5592203, lng: -81.8042197,
      note: "209 Ann St, Key West, FL 33040.", mapQuery: "209 Ann St, Key West, FL 33040", ll: [24.5592203, -81.8042197] },
    { name: "The Reach Key West — Armand & Allison, Jasmine, Desi, Maddie", cat: "stay", lat: 24.5452, lng: -81.7998, approx: true,
      note: "1435 Simonton St, Key West, FL 33040. The Reach Key West, Curio Collection by Hilton.",
      mapQuery: "1435 Simonton St, Key West, FL 33040" },
    { name: "Hilton Garden Inn Key West — Olivia & Maddison", cat: "stay", lat: 24.569945, lng: -81.753203,
      note: "3850 N Roosevelt Blvd, Key West, FL 33040. Hilton Garden Inn Key West / The Keys Collection.",
      mapQuery: "3850 N Roosevelt Blvd, Key West, FL 33040", ll: [24.569945, -81.753203] },
    // More lodging — add one per place, for example:
    // { name: "Hotel / rental name (guest names)", cat: "stay", lat: 24.55, lng: -81.80,
    //   note: "123 Example St — rooms for the Smith family", mapQuery: "123 Example St, Key West, FL" },
  ],
  // Handy tips shown under the map
  info: [
    "Key West is small: most of Old Town is walkable or an easy bike ride.",
    "The ceremony is on the beach at 5:00 PM and sunset is around 5:40 PM — bring a light layer for after dark.",
    "Dinner at Martin's is on Duval Street, a short ride from Smathers Beach."
  ],

  // ---------- PHOTO BOOTH ----------
  // Photo booth is open all the time. (Set an ISO time here to lock it until then.)
  boothOpensAt: null,
  // The scavenger hunt stays hidden ("No peeking!") until this moment (Key West time).
  huntOpensAt: "2026-12-12T18:00:00-05:00",
  propSets: [
    { name: "Wedding", props: ["👰","🤵","💍","💐","🥂","🍾","🎂","💒","🕊️","👑","🎩","🎀","💃","🕺","❤️","🤍"],
      banners: ["Just Married!", "Toni + Matthew", "Team Toni", "Team Matthew", "Cheers!", "Here Comes the Bride"] },
    { name: "Step Brothers", props: ["🛏️","🥁","🚁","🍷","🕶️","🎤","🎸","🥋","🏀","🧑‍🎤"],
      banners: ["Prestige Worldwide", "Catalina Wine Mixer", "Step Brothers"],
      // Speech bubbles (💬 talking) and thought bubbles (think: true 💭). Swap in your favorite quotes!
      bubbles: [
        "I didn't want salmon. I said it 4 times.", "This wedding's horseshit.", "I just put my nutsack on your drum set.", "I'm not going to call him Dad, even if there's a fire.",
        "Did we just become best friends?", "Holy shnikes!", "Prestige Worldwide!", "Catalina Wine Mixer!", "Step Brothers!",
        { t: "Wait... we're getting married?", think: true }, { t: "Is this the Catalina Wine Mixer?", think: true }] },
    { name: "Key West", props: ["🐓","🐈","🍋","🌅","🏝️","⚓","🐚","🦀","🐠","🌊","🛥️","🎺"],
      banners: ["Conch Republic", "90 Miles to Cuba", "Mile Marker 0", "Southernmost Wedding", "Sunset Squad"] },
    { name: "SpongeBob", props: [], art: ["sponge","star","pineapple","burger","jelly","crab","spatula","flower","hat","bubbles"],
      banners: ["Best Friends Forever", "Bikini Bottom Bride"],
      // Speech bubbles with quotes — swap in your family's favorites!
      bubbles: [
        { t: "Best Day Ever!", size: 0.09, fill: "#ffe14d" },   // big & yellow: our aisle song!
        "Chocolate! Sweet, sweet chocolate!",
        "This is the Krusty Krab? No, this is Patrick!",
        "The Hash-Slinging Slasher!",
        "I'm ready!", "Is mayonnaise an instrument?", "Barnacles!", "Oh, tartar sauce!",
        "F is for friends who do stuff together", "I'm a Goofy Goober!", "Tentacles!", "Imagination!", { t: "I'm ready... to say I do!", think: true }] },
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
  ]

  // The scavenger hunt is NOT here on purpose: it lives encrypted in hunt.enc.json (see README).
};
