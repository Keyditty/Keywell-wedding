// ============================================================
//  EDIT THIS FILE to customize the app — no other code needed.
// ============================================================
window.WEDDING = {
  names: ["Toni", "Matthew"],
  hashtag: "#KeyWestKeywells",
  location: "Key West, Florida",
  // ISO date/time of the ceremony (used for the countdown)
  date: "2026-12-11T16:30:00-05:00",
  welcome: "Welcome to our Key West wedding! Explore the schedule, snap photos in the booth, test your knowledge, and hunt for treasure around the island.",

  // Drop your photos in /assets and set the filenames here.
  // (If a file is missing the app shows a tropical placeholder.)
  couplePhoto: "assets/couple.jpg",
  // Cover collage (5 photos, in this order: big portrait, top, wide, square, small). Add/replace files in /assets.
  collage: ["assets/photos/hogs.jpg", "assets/photos/pier.jpg", "assets/photos/cruise.jpg", "assets/photos/balcony.jpg", "assets/photos/tux.jpg"],
  collagePos: ["50% 40%", "72% 50%", "50% 50%", "40% 45%", "22% 45%"],   // where each home-screen photo is centered when cropped   // where each home-screen photo is centered when cropped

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
    // view = the screen to open, target = the thing to point at (a CSS selector)
    { icon: "💍", title: "Welcome to Keywell Wedding!", text: "Your guide to Toni & Matthew's Key West wedding weekend, Dec 10–13. Let's take a quick tour of the real screens.", view: "home", target: ".hero" },
    { icon: "👋", title: "Add your name", text: "Type your name here on Home so we can keep your score and photos. You can change it any time.", view: "home", target: "#nm, #chg" },
    { icon: "⭐", title: "Your points & level", text: "Everything you do earns points and moves you up from New Conch in Town to Key West Legend. Tap this card any time to see all the levels.", view: "home", target: "#lvlgo" },
    { icon: "📅", title: "Schedule", text: "Every event, with Apple Maps and Google Maps buttons. You can add your own plans too.", view: "events", target: ".ev" },
    { icon: "🗺️", title: "Map", text: "The ceremony, dinners and where everyone is staying. Tap a pin for details.", view: "map", target: ".leaflet-container, #map" },
    { icon: "📸", title: "Photo Booth: filters", text: "Tap Start Camera, then swipe through the filters: Our Wedding, Smathers Beach, Key West, Bikini Bottom, Prestige Worldwide and more.", view: "booth", target: "#frames" },
    { icon: "🎩", title: "Photo Booth: props", text: "Take your photo first. Then you'll see hats, glasses, Key West, SpongeBob and Step Brothers props, speech bubbles and banners to add. Drag to move, tap to resize or remove, then save it to your phone.", view: "booth", target: "#start" },
    { icon: "🎯", title: "Quizzes, challenges & badges", text: "Over 100 challenges, 6 trivia quizzes and 50+ badges. The Levels button shows how to level up.", view: "play", target: ".seg" },
    { icon: "🧭", title: "The scavenger hunt", text: "It stays hidden until Saturday, Dec 12 at 6:00 PM. No peeking! You'll play with a team, and it's scored separately from Party Points.", view: "hunt", target: "#app h2" },
    { icon: "🍹", title: "Buy us a drink?", text: "Tap this button on Home to show a Venmo or Cash App QR code. Show it to a stranger and see what happens!", view: "home", target: "#drink" },
    { icon: "🎵", title: "Wedding music", text: "Tap the 🔇 button at the bottom right any time to turn the wedding music on or off.", view: "home", target: "#mbtn" },
    { icon: "📲", title: "Safari or Home Screen app? Pick one!", text: "You can use this app in Safari, or install it on your Home Screen (Share ⬆️, then Add to Home Screen). Those are two separate places that don't share your points, so pick one and stick with it. The Home Screen app is best: it opens like a real app and works with weak signal.", view: "saver", target: ".card" },
    { icon: "💾", title: "Backups", text: "Your points live on your phone. Tap Save backup here now and then (Saturday night and Sunday morning are good times), or copy your progress as text and paste it into a Note. If you switch between Safari and the Home Screen app or get a new phone, use Restore on the new one. Nothing is counted twice.", view: "saver", target: "#bak" }
  ],



  // ---------- PREDICTIONS (everyone). Fill in `answer` (the index of the right option, starting at 0) after the wedding to award points. ----------
  predictions: [
    { id: "p1", q: "Who will cry first at the ceremony?", options: ["Toni", "Matthew", "The officiant", "Someone in the front row"], answer: null, points: 10 },
    { id: "p2", q: "Will the ceremony start on time?", options: ["Right on time", "Up to 10 minutes late", "More than 10 minutes late"], answer: null, points: 10 },
    { id: "p3", q: "How long will the ceremony last?", options: ["Under 10 minutes", "10 to 20 minutes", "Over 20 minutes"], answer: null, points: 10 },
    { id: "p4", q: "What will the weather be at 4:30 PM?", options: ["Sunny", "Partly cloudy", "Cloudy", "Rain"], answer: null, points: 10 },
    { id: "p5", q: "Will a rooster crash the ceremony?", options: ["Yes, bok bok!", "Nope"], answer: null, points: 10 },
    { id: "p6", q: "Who will say \"I do\" louder?", options: ["Toni", "Matthew", "It's a tie"], answer: null, points: 10 },
    { id: "p7", q: "How long will the kiss last?", options: ["A quick peck (under 3 seconds)", "A nice one (3 to 6 seconds)", "A movie kiss (over 6 seconds)"], answer: null, points: 10 },
    { id: "p8", q: "How will Matthew react when he sees Toni?", options: ["Big smile", "Happy tears", "Speechless", "A little dance"], answer: null, points: 10 }
  ],

  // ---------- FOR GUESTS WHO CAN'T BE THERE: their own challenges and level thresholds ----------
  remote: {
    levels: [
      { n: 1, icon: "🐚", title: "New Conch in Town", min: 0, msg: "Welcome to the celebration!" },
      { n: 2, icon: "🪼", title: "Jellyfish Hunter", min: 40, msg: "I'm ready!" },
      { n: 3, icon: "🍍", title: "Bikini Bottom Resident", min: 80, msg: "Bikini Bottom salutes you!" },
      { n: 4, icon: "🤝", title: "Best Friends Forever", min: 130, msg: "Best Friends Forever!" },
      { n: 5, icon: "🍔", title: "Employee of the Month", min: 190, msg: "Order up! Employee of the Month!" },
      { n: 6, icon: "🛥️", title: "Prestige Worldwide", min: 250, msg: "Welcome to Prestige Worldwide!" },
      { n: 7, icon: "🥜", title: "Goofy Goober", min: 320, msg: "You're a Goofy Goober!" },
      { n: 8, icon: "🍷", title: "Catalina Wine Mixer VIP", min: 400, msg: "Look at you, Catalina VIP!" },
      { n: 9, icon: "🔱", title: "King Neptune", min: 480, msg: "All hail King Neptune!" },
      { n: 10, icon: "👑", title: "Key West Legend", min: 560, msg: "You're a Key West Legend, from anywhere!" }
    ],
    challengeCats: [
      { id: "rt", icon: "🥂", name: "Celebrate with us" },
      { id: "rk", icon: "🌴", name: "Spot Key West (at home)" }
    ],
    challenges: [
      { id: "R01", cat: "rt", title: "Take a photo in the Virtual Photo Booth.", points: 10, ev: "Tracked by the app", auto: "booth1" },
      { id: "R02", cat: "rt", title: "Take five photos in the booth.", points: 20, ev: "Tracked by the app", auto: "booth5" },
      { id: "R03", cat: "rt", title: "Send us some love by email.", points: 15, ev: "Tracked by the app", auto: "love" },
      { id: "R04", cat: "rt", title: "Raise a virtual toast.", points: 10, ev: "Tracked by the app", auto: "toast" },
      { id: "R05", cat: "rt", title: "Watch the ceremony livestream (or the replay).", points: 20, ev: "Honor system", yes: "✅ Yes, I watched!" },
      { id: "R06", cat: "rt", title: "Add a photo to the Wedding Album.", points: 15, ev: "Photo", yes: "✅ Yes, I added one!" },
      { id: "R07", cat: "rt", title: "Dress up for the ceremony and take a photo of your outfit.", points: 15, ev: "Photo" },
      { id: "R08", cat: "rt", title: "Toast us at 4:30 PM Eastern on Friday with a drink in hand.", points: 15, ev: "Photo" },
      { id: "R10", cat: "rk", title: "Find a pineapple, in your kitchen or at the store.", points: 10, ev: "Photo", icon: "🍍" },
      { id: "R11", cat: "rk", title: "Spot a rooster or chicken. A toy or a picture counts.", points: 10, ev: "Photo", icon: "🐓" },
      { id: "R12", cat: "rk", title: "Find a conch shell or any seashell.", points: 10, ev: "Photo", icon: "🐚" },
      { id: "R13", cat: "rk", title: "Find a palm tree, or something shaped like one.", points: 10, ev: "Photo", icon: "🌴" },
      { id: "R14", cat: "rk", title: "Make a tropical drink in the fanciest glass you own.", points: 10, ev: "Photo", icon: "🍹" },
      { id: "R15", cat: "rk", title: "Find a flamingo. A pink lawn flamingo, shirt or pool float counts.", points: 10, ev: "Photo", icon: "🦩" },
      { id: "R16", cat: "rk", title: "Eat a slice of key lime pie (or anything lime) and share a photo.", points: 10, ev: "Photo", icon: "🥧" },
      { id: "R17", cat: "rk", title: "Find a key and hold it up for a \"Key West\" photo.", points: 5, ev: "Photo", icon: "🔑" },
      { id: "R18", cat: "rk", title: "Strike your best pirate pose.", points: 15, ev: "Photo", icon: "🏴‍☠️" },
      { id: "R19", cat: "rk", title: "Strike your best Step Brothers pose. Bunk beds optional.", points: 15, ev: "Photo", icon: "🥁" },
      { id: "R20", cat: "rk", title: "Do your best SpongeBob impression on video.", points: 20, ev: "Video", icon: "🧽" },
      { id: "R21", cat: "rk", title: "Take a photo of a sunset on the wedding weekend.", points: 15, ev: "Photo", icon: "🌅" }
    ]
  },

  // ---------- LEVELS (based on Total Weekend Points = Party Points + Hunt Score) ----------
  levels: [
    { n: 1, icon: "🐚", title: "New Conch in Town", min: 0, msg: "Welcome to the island!" },
    { n: 2, icon: "🪼", title: "Jellyfish Hunter", min: 50, msg: "I'm ready!" },
    { n: 3, icon: "🍍", title: "Bikini Bottom Resident", min: 100, msg: "Bikini Bottom salutes you!" },
    { n: 4, icon: "🤝", title: "Best Friends Forever", min: 200, msg: "Best Friends Forever!" },
    { n: 5, icon: "🍔", title: "Employee of the Month", min: 350, msg: "Order up! Employee of the Month!" },
    { n: 6, icon: "🛥️", title: "Prestige Worldwide", min: 500, msg: "Welcome to Prestige Worldwide!" },
    { n: 7, icon: "🥜", title: "Goofy Goober", min: 750, msg: "You're a Goofy Goober!" },
    { n: 8, icon: "🍷", title: "Catalina Wine Mixer VIP", min: 1000, msg: "Look at you, Catalina VIP!" },
    { n: 9, icon: "🔱", title: "King Neptune", min: 1250, msg: "All hail King Neptune!" },
    { n: 10, icon: "👑", title: "Key West Legend", min: 1500, msg: "You've become a Key West Legend!" }
  ],
  // Saturday night finish line (always shown with a map button on Home).
  finishLine: { name: "Mattheessen's Candy Kitchen", address: "419 D Duval Street, Key West, FL", time: "9:45 PM Saturday" },
  // Final scoring deadline for the weekend (Sunday). Not shown yet; set an ISO time when you decide.
  finalDeadline: null,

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
      place: "Old Town Tavern & Beer Garden", address: "900 Duval St, Key West, FL 33040",
      mapQuery: "Old Town Tavern & Beer Garden, 900 Duval St, Key West, FL 33040", ll: [24.55181, -81.80006], icon: "🍹",
      notes: "Settle in and say hello at the Old Town Tavern & Beer Garden. Casual island attire." },
    { title: "Girls' Day: Brunch & Getting Ready", start: "2026-12-11T11:30:00-05:00", end: "2026-12-11T15:30:00-05:00",
      place: "Our Airbnb", address: "1102 Duval St, Key West, FL 33040",
      mapQuery: "1102 Duval St, Key West, FL 33040", ll: [24.54981, -81.79856], icon: "💅",
      notes: "Brunch, bubbly, hair, makeup and lots of laughs while the girls get ready for the big moment. Wear something comfy that buttons or zips up the front, and bring your dress and your good mood." },
    { title: "Wedding Ceremony", start: "2026-12-11T16:30:00-05:00", end: "2026-12-11T17:30:00-05:00",
      place: "Smathers Beach — Entrance 8", address: "S Roosevelt Blvd, Key West, FL",
      mapQuery: "Wedding Beach Entrance, Key West, FL", ll: [24.552128, -81.7697861], icon: "💍",
      notes: "4:30 PM at Entrance 8. Beach formal, barefoot encouraged. Sunset is around 5:40 PM. Photos follow the ceremony." },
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
    { title: "Dinner at Alonzo's Oyster Bar", start: "2026-12-12T18:00:00-05:00", end: "2026-12-12T19:15:00-05:00",
      place: "Alonzo's Oyster Bar", address: "700 Front St, Key West, FL 33040",
      mapQuery: "Alonzo's Oyster Bar, Key West, FL", ll: [24.5615704, -81.8035128], icon: "🦪",
      notes: "Reservation for 11 at 6:00 PM, outdoor seating, at the Historic Seaport. Nice and close to the boat parade." },
    { title: "Scavenger Hunt", start: "2026-12-12T18:00:00-05:00", end: "2026-12-12T23:00:00-05:00",
      icon: "🧭", noMap: true,
      notes: "Your assignments are revealed in the app at 6:00 PM. It starts at the Historic Seaport and works its way over toward Duval Street. No peeking! Scoring stops at 11:00 PM and you can submit your points from anywhere. Then come celebrate at Mattheessen's Candy Kitchen." },
    { title: "Lighted Boat Parade", start: "2026-12-12T20:00:00-05:00", end: "2026-12-12T21:30:00-05:00",
      place: "Historic Seaport (Schooner Wharf Bar)", address: "202 William St, Key West, FL 33040",
      mapQuery: "Schooner Wharf Bar, Key West, FL", icon: "⛵",
      notes: "35th Annual Lighted Boat Parade at 8:00 PM along the Historic Seaport. Steel drum music starts at 6:00 PM. Best viewing is right by the harbor, steps from dinner." },
    { title: "Finish Line: Mattheessen's Candy Kitchen", start: "2026-12-12T21:45:00-05:00", end: "2026-12-12T23:00:00-05:00",
      place: "Mattheessen's Candy Kitchen", address: "419 D Duval Street, Key West, FL 33040",
      mapQuery: "Mattheessen's Candy Kitchen 419 D Duval Street, Key West, FL", icon: "🍪",
      notes: "Meet here at 9:45 PM for dessert and fun! Scavenger hunt scoring stays open until 11:00 PM, and you don't have to be here to submit your points. The shop is open until midnight, so there's no rush. Phone: (305) 923-5418." },
    { title: "Party on Duval Street", start: "2026-12-12T23:00:00-05:00", end: "2026-12-12T23:59:00-05:00", endLabel: "till",
      place: "Duval Street", address: "Duval St, Key West, FL 33040",
      mapQuery: "Duval Street, Key West, FL", icon: "🎉",
      notes: "After dessert, let's party on Duval! (Time to be announced.)" },
    { title: "Farewell Brunch at Four Marlins", start: "2026-12-13T12:30:00-05:00", end: "2026-12-13T14:00:00-05:00",
      place: "Four Marlins at The Reach Key West", address: "1435 Simonton St, Key West, FL 33040",
      mapQuery: "Four Marlins The Reach Key West, 1435 Simonton St, Key West, FL 33040", ll: [24.54756, -81.79419], icon: "🥂",
      notes: "One last meal together, with the Atlantic right in front of us. Reservation confirmed. Come hungry and bring your camera!" }

  ],

  // ---------- MAP ----------
  // lat/lng are APPROXIMATE for now — send exact pins/addresses and we'll fix them.
  // cat: "wedding" | "eat" | "stay" | "hunt" | "info"
  mapCenter: [24.5510, -81.7900],
  places: [
    { name: "Wedding Ceremony — Smathers Beach, Entrance 8", cat: "wedding", lat: 24.552128, lng: -81.7697861,
      note: "Fri Dec 11, 4:30 PM. Use beach access #8 off S Roosevelt Blvd.",
      mapQuery: "Wedding Beach Entrance, Key West, FL", ll: [24.552128, -81.7697861] },
    { name: "Old Town Tavern & Beer Garden (Welcome Drinks)", cat: "eat", lat: 24.55181, lng: -81.80006, ll: [24.55181, -81.80006],
      note: "900 Duval St, Key West, FL 33040. Thu Dec 10, 6:00 PM. Arrivals and welcome drinks.",
      mapQuery: "Old Town Tavern & Beer Garden, 900 Duval St, Key West, FL 33040" },
    { name: "Martin's (Wedding Dinner)", cat: "eat", lat: 24.55144, lng: -81.79944, ll: [24.55144, -81.79944],
      note: "917 Duval St, Key West, FL 33040. Dinner after the ceremony and pictures.",
      mapQuery: "Martin's 917 Duval St, Key West, FL 33040" },
    { name: "Alonzo's Oyster Bar (Saturday dinner)", cat: "eat", lat: 24.5615704, lng: -81.8035128,
      note: "700 Front St, Key West, FL 33040. Sat Dec 12, 6:00 PM, party of 11, outdoor seating, at the Historic Seaport.",
      mapQuery: "Alonzo's Oyster Bar, Key West, FL", ll: [24.5615704, -81.8035128] },
    { name: "Lighted Boat Parade (Historic Seaport)", cat: "info",
      note: "Sat Dec 12 at 8:00 PM. Best viewing at the harbor by Schooner Wharf Bar, a short walk from dinner.", mapQuery: "Schooner Wharf Bar, Key West, FL" },
    { name: "Where Toni & Matthew are staying", cat: "stay", lat: 24.54981, lng: -81.79856, ll: [24.54981, -81.79856],
      note: "1102 Duval St, Key West, FL 33040. The girls get ready here before the ceremony.",
      mapQuery: "1102 Duval St, Key West, FL 33040" },
    { name: "Grandma Jenny & Papa Rich", cat: "stay", lat: 24.5592203, lng: -81.8042197,
      note: "209 Ann St, Key West, FL 33040.", mapQuery: "209 Ann St, Key West, FL 33040", ll: [24.5592203, -81.8042197] },
    { name: "The Reach Key West — Armand & Allison, Jazmyn, Maddy", cat: "stay", lat: 24.54756, lng: -81.79419, ll: [24.54756, -81.79419],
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
    "The ceremony is on the beach at 4:30 PM and sunset is around 5:40 PM — bring a light layer for after dark.",
    "Dinner at Martin's is on Duval Street, a short ride from Smathers Beach."
  ],

  // ---------- PHOTO BOOTH ----------
  // Photo booth is open all the time. (Set an ISO time here to lock it until then.)
  boothOpensAt: null,
  // The scavenger hunt stays hidden ("No peeking!") until this moment (Key West time).
  huntOpensAt: "2026-12-12T18:00:00-05:00",
  propSets: [
    // Each set = a theme for the Speech bubbles & Banners tabs. (Props live in props2.js.)
    { name: "Wedding", banners: ["Just Married!", "Toni + Matthew", "Team Toni", "Team Matthew", "Cheers!", "Here Comes the Bride"],
      bubbles: ["I do!", "She said yes!", "He said yes!", "Open bar? Yes please!", "Cheers!", "Best. Day. Ever.", "Kiss! Kiss! Kiss!", "Who's ready to party?", { t: "Is it cake time yet?", think: true }] },
    { name: "Step Brothers", banners: ["Prestige Worldwide", "Catalina Wine Mixer", "Step Brothers"],
      bubbles: [
        "I didn't want salmon. I said it 4 times.", "This wedding's horseshit.", "I just put my nutsack on your drum set.", "I'm not going to call him Dad, even if there's a fire.", "We're here to fuck shit up.",
        "Did we just become best friends?", "Holy shnikes!", "Prestige Worldwide!", "Catalina Wine Mixer!", "Step Brothers!",
        { t: "Wait... we're getting married?", think: true }, "Your voice is a combination of Fergie & Jesus.", { t: "Is this the Catalina Wine Mixer?", think: true }] },
    { name: "Pirate", banners: ["Ahoy Matey!", "X Marks the Spot", "Pirate Wedding", "Captain & First Mate"],
      bubbles: ["Walk the plank!", "Arrr!", "Shiver me timbers!", "Where be the rum?", "Yo ho ho!", "Dead men tell no tales", { t: "Where did I bury the treasure?", think: true }] },
    { name: "Key West", banners: ["Conch Republic", "90 Miles to Cuba", "Mile Marker 0", "Southernmost Wedding", "Sunset Squad", "Island Time", "No Shoes No Problem"],
      bubbles: ["Ninety miles to Cuba!", "It's 5 o'clock somewhere!", "Bok bok!", "Rooster crossed the road for the wedding", "Conch Republic forever!", "Save a rooster, ride a bike", "Where's the key lime pie?", { t: "Is that rooster judging me?", think: true }] },
    { name: "SpongeBob",
      banners: ["Best Friends Forever", "Bikini Bottom Bride"],
      bubbles: [
        { t: "Best Day Ever!", size: 0.09, fill: "#ffe14d" },   // big & yellow: our aisle song!
        "Chocolate! Sweet, sweet chocolate!",
        "This is the Krusty Krab? No, this is Patrick!",
        "The Hash-Slinging Slasher!",
        "I'm ready!", "Is mayonnaise an instrument?", "Barnacles!", "Oh, tartar sauce!",
        "F is for friends who do stuff together", "I'm a Goofy Goober!", "Tentacles!", "Imagination!", { t: "I'm ready... to say I do!", think: true }] }
  ],

  // Background music: starts muted; a guest taps the 🔇 button to turn it on. Songs play in order and repeat.
  // Wedding-weekend splash screens. 1st open = Coronation Day, 2nd open = Wedding Day (starts the wedding music).
  // song: optional audio file for the Coronation Day card. Drop the file in assets/audio/ with this name (skipped if it isn't there).
  dayCards: [
    { icon: "👑", kicker: "IT'S", title: "Coronation Day!", msg: "The gates are open and the whole island is invited. Toni & Matthew's Key West wedding weekend has begun!", button: "Let's celebrate!", confetti: "👑❄️✨🎉💖👑🎊", song: "assets/audio/coronation-day.mp3" },
    { icon: "💍", kicker: "IT'S", title: "Wedding Day!", msg: "Today Toni & Matthew say \"I do\" on Smathers Beach at 4:30 PM. Turn up the music!", button: "Play our wedding music", confetti: "💍🎉✨💖🥂🎊🌴", music: true }
  ],
  // After the wedding: a thank-you card first, then a separate card pointing everyone to the shared photo album (W.albumUrl).
  thanks: {
    card: { icon: "💗", kicker: "FROM THE BOTTOM OF OUR HEARTS", title: "Thank you for joining us", button: "Continue", confetti: "💗✨🎉💍🥂🌴💖🎊",
      msg: "You made our wedding day everything we dreamed of and more. We love every one of you, and we will carry this weekend with us for the rest of our lives.\n\nWith all our love,\nToni & Matthew 💗" },
    inperson: "Thank you for traveling to Key West, for standing beside us on the beach, and for filling our hearts and our photos with so much joy.",
    remote: "Thank you for sharing this special moment with us from wherever you were. Even from afar, we felt you with us every minute, and we cannot wait to hug you.",
    album: { icon: "📸", kicker: "ONE LAST THING", title: "Share your photos & videos!", button: "Open the album", later: "Maybe later", confetti: "📸🎉✨💖🎊🎥🌴",
      msg: "Please upload your videos and pictures to our shared album: the ones from in person, and the ones you took at home celebrating from afar. We want to see every moment!" }
  },
  // Shown the first time an in-person guest opens the app at/after the hunt reveal time (6:00 PM Sat). Then it jumps to the Hunt tab.
  huntCard: { icon: "🧭", kicker: "IT'S TIME", big: "THE HUNT IS ON!", msg: "Read the rules first, then go make some memories!", button: "Let's go!", confetti: "🧭🎉✨🏆📸🎊🌴💖" },
  // Winner announcement (shown once per phone, to everyone, on the next open). Remove this block to switch it off.
  winner: { name: "MADDISON", title: "THE LEGEND OF KEY WEST", photo: "assets/winners/legend.jpg", button: "Congratulations! 🎉", confetti: "🏆👑🎆🎉✨🎊💖🥂",
    sub: "#1 Overall Prize · Key West Legend, the highest possible level · Joint winners of the Scavenger Hunt: Team Olivia & Maddison" },
  bgMusic: { tracks: ["assets/audio/best-day-ever.mp3", "assets/audio/fun.mp3"], volume: 0.4,
    intro: [["Toni's walk song", "Best Day Ever"], ["Matthew's walk song", "F.U.N. Song"]] },

  // ---------- CELEBRATING FROM AFAR ----------
  // Paste the links here when you have them. Empty = the button says "Coming soon".
  livestream: { url: "https://video.ibm.com/channel/wtg-live", replayUrl: "https://video.ibm.com/channel/wtg-live", note: "" },      // note: optional, e.g. a password to show under the button
  howWeMet: { photo: "assets/photos/vegas-bacon.jpg", title: "We knew from the beginning", text: "Las Vegas, ringing in 2013, soon after we met. The fortune cookie said it first: \"Stop searching forever. Happiness is just next to you.\"" },
  albumUrl: "https://photos.app.goo.gl/QiCK2ywZdKqRkydZ7",                                          // shared Google Photos album link
  love: {
    emails: ["Mkeywell@yahoo.com", "tonikeywell@gmail.com"],   // "Send Us Love" emails go to both
    subject: "Love for Toni & Matthew",
    templates: [
      { icon: "🎉", title: "Congratulations", body: "Congratulations, Toni and Matthew! I'm celebrating with you from afar and wanted to send you both my love." },
      { icon: "💡", title: "Marriage Advice", body: "Toni and Matthew, here's my advice for a happy marriage:\n\n" },
      { icon: "📸", title: "Favorite Memory", body: "One of my favorite memories with you is:\n\n" },
      { icon: "🥂", title: "First Anniversary Message", body: "Here's a message for you both to read on your first wedding anniversary:\n\n" },
      { icon: "🎶", title: "Song Dedication", body: "I'd like to dedicate this song to Toni and Matthew:\n\nSong:\nArtist:\nWhy I chose it:\n" },
      { icon: "🌎", title: "Celebrating From Afar", body: "I'm celebrating the Key West Keywells wedding from:\n\n" }
    ]
  },
  story: {
    title: "Our Story",
    paras: [
      "Toni and Matthew have been together since December 2012. That's 14 years, 15 Christmases, and counting.",
      "Each of them brought children into the relationship, and somewhere along the way their families became one big, wonderfully tangled family. Their kids don't think of themselves as anything less than true siblings.",
      "After 14 wonderful years together, they finally decided to get the government involved.",
      "On Friday, December 11, 2026, in Key West, they're making it official. They wish every one of you could be there. Since you can't, here's the next best thing: a little corner of the internet so you can celebrate with us from wherever you are."
    ],
    photos: ["vegas-bacon", "spongebob", "bw", "kiss", "dinner", "vegas-sign", "vegas-night", "submarine", "rocking-chair", "oktoberfest", "kayak", "coaster", "steakhouse", "chimneysweep", "detroit", "western", "newyears", "woods", "sanfran", "limo", "raptor", "tongues", "pool"].map(n => "assets/photos/" + n + ".jpg").concat([1, 2, 3, 4, 5].map(n => "assets/collage-" + n + ".jpg")),
    closing: "Miles apart, together at heart."
  },

  // ---------- QUIZZES ----------
  quizzes: [
    // Quizzes with no questions are hidden. Fill in the two below with your own facts (don't guess!) and they appear.
    { id: "us", title: "How Well Do You Know Matthew & Toni?", icon: "💑", points: 5, bonus: 10, questions: [
      // { q: "Where did Toni and Matthew first meet?", options: ["Option 1","Option 2","Option 3","Option 4"], a: 0 },
    ]},
    { id: "fam", title: "Family Trivia", icon: "👨‍👩‍👧‍👦", points: 5, bonus: 10, questions: [
    ]},
    { id: "kw", title: "Key West Trivia", icon: "🌴", points: 10, questions: [
      { q: "How many miles from Key West to Cuba?", options: ["90","250","400","15"], a: 0 },
      { q: "Which author famously lived in Key West?", options: ["Hemingway","Twain","Steinbeck","Fitzgerald"], a: 0 },
      { q: "What animal famously roams Key West streets?", options: ["Roosters & chickens","Llamas","Goats","Peacocks"], a: 0 },
      { q: "Mile Marker 0 is on which street?", options: ["Duval","Whitehead","Fleming","Truman"], a: 1 }
    ]},
    { id: "sb", title: "SpongeBob SquarePants Trivia", icon: "🧽", points: 5, bonus: 10, questions: [
      { q: "What is the name of SpongeBob's pet snail?", options: ["Larry", "Gary", "Barry", "Sheldon"], a: 1 },
      { q: "Where does SpongeBob live?", options: ["A pineapple under the sea", "A rock", "A moai head", "A giant shoe"], a: 0 },
      { q: "Where does SpongeBob work?", options: ["The Chum Bucket", "The Salty Spitoon", "The Rusty Anchor", "The Krusty Krab"], a: 3 },
      { q: "Who is SpongeBob's best friend?", options: ["Squidward", "Mr. Krabs", "Patrick Star", "Sandy Cheeks"], a: 2 },
      { q: "Which instrument does Squidward play?", options: ["Trumpet", "Clarinet", "Banjo", "Piano"], a: 1 },
      { q: "Which state is Sandy Cheeks from?", options: ["Texas", "Florida", "California", "Hawaii"], a: 0 },
      { q: "Who is always trying to steal the Krabby Patty formula?", options: ["Squidward", "Larry the Lobster", "Mermaid Man", "Plankton"], a: 3 },
      { q: "What is Mr. Krabs' first name?", options: ["Edward", "Ernest", "Eugene", "Elmer"], a: 2 },
      { q: "What is the name of Plankton's computer wife?", options: ["Carol", "Karen", "Karla", "Kim"], a: 1 },
      { q: "In the F.U.N. Song, what does the F stand for?", options: ["Friends who do stuff together", "Fish who dance", "Fun, fun, fun", "Food from the Krusty Krab"], a: 0 }
    ]},
    { id: "sbro", title: "Step Brothers Trivia", icon: "🥁", points: 5, bonus: 10, questions: [
      { q: "Who plays Brennan Huff in Step Brothers?", options: ["John C. Reilly", "Will Ferrell", "Adam Scott", "Seth Rogen"], a: 1 },
      { q: "Who plays Dale Doback?", options: ["John C. Reilly", "Will Ferrell", "Steve Carell", "Paul Rudd"], a: 0 },
      { q: "What company do Brennan and Dale start?", options: ["Catalina Entertainment", "Huff & Doback Inc.", "Bunk Bed Productions", "Prestige Worldwide"], a: 3 },
      { q: "At which event do Brennan and Dale perform their song?", options: ["The Prestige Gala", "The Doback Family Reunion", "The Catalina Wine Mixer", "The Boat Show"], a: 2 },
      { q: "Who directed Step Brothers?", options: ["Judd Apatow", "Adam McKay", "Todd Phillips", "Will Gluck"], a: 1 },
      { q: "What do Brennan and Dale end up sharing?", options: ["Bunk beds", "A pickup truck", "A karate studio", "A paper route"], a: 0 },
      { q: "Which instrument does Dale play?", options: ["Guitar", "Saxophone", "Piano", "Drums"], a: 3 },
      { q: "In what year did Step Brothers come out?", options: ["2004", "2010", "2008", "2006"], a: 2 },
      { q: "Complete the line: \"Did we just become ___?\"", options: ["Business partners", "Best friends", "Step brothers", "Roommates"], a: 1 },
      { q: "Who plays Brennan's brother Derek?", options: ["Adam Scott", "Rob Riggle", "Will Arnett", "Kyle Gass"], a: 0 }
    ]},
    { id: "gd", title: "Grateful Dead Trivia", icon: "🌹", points: 5, bonus: 10, questions: [
      { q: "Who was the Grateful Dead's lead guitarist and best-known face?", options: ["Bob Weir", "Jerry Garcia", "Phil Lesh", "Mickey Hart"], a: 1 },
      { q: "In which state did the Grateful Dead form?", options: ["California", "New York", "Colorado", "Florida"], a: 0 },
      { q: "What are devoted Grateful Dead fans called?", options: ["Dead Rockers", "Garcia Gang", "Skull Fans", "Deadheads"], a: 3 },
      { q: "What is the famous skull-and-lightning-bolt logo called?", options: ["Skull and Roses", "Bolt Head", "Steal Your Face", "Lightning Skull"], a: 2 },
      { q: "Which song contains \"What a long strange trip it's been\"?", options: ["Casey Jones", "Truckin'", "Ripple", "Friend of the Devil"], a: 1 },
      { q: "In what year did Jerry Garcia pass away?", options: ["1995", "1985", "1992", "2001"], a: 0 },
      { q: "Which Ben & Jerry's flavor is named after Jerry Garcia?", options: ["Chunky Garcia", "Phish Food", "Jerry's Crunch", "Cherry Garcia"], a: 3 },
      { q: "Which of these is a Grateful Dead album?", options: ["Abbey Road", "Rumours", "American Beauty", "Harvest"], a: 2 },
      { q: "What was the Grateful Dead's biggest hit single, in 1987?", options: ["Uncle John's Band", "Touch of Grey", "Sugar Magnolia", "Box of Rain"], a: 1 },
      { q: "Which instrument does Phil Lesh play?", options: ["Bass guitar", "Drums", "Keyboards", "Saxophone"], a: 0 }
    ]},
    { id: "wed", title: "Wedding & Marriage Trivia", icon: "💒", points: 5, bonus: 10, questions: [
      { q: "Which hand traditionally wears the wedding ring in the U.S.?", options: ["Right", "Left", "Either", "Neither"], a: 1 },
      { q: "\"Something old, something new, something borrowed, something ___\"", options: ["Blue", "Gold", "Green", "Silver"], a: 0 },
      { q: "What is the traditional gift for a 25th wedding anniversary?", options: ["Gold", "Pearl", "Paper", "Silver"], a: 3 },
      { q: "What is the traditional gift for a 50th wedding anniversary?", options: ["Silver", "Diamond", "Gold", "Ruby"], a: 2 },
      { q: "What is the traditional gift for a first wedding anniversary?", options: ["Cotton", "Paper", "Tin", "Wood"], a: 1 },
      { q: "Which gem is the traditional choice for an engagement ring?", options: ["Diamond", "Ruby", "Emerald", "Sapphire"], a: 0 },
      { q: "Who traditionally stands beside the groom at the ceremony?", options: ["The ring bearer", "The officiant", "The usher", "The best man"], a: 3 },
      { q: "On what date is Toni and Matthew's wedding?", options: ["December 12, 2026", "December 10, 2026", "December 11, 2026", "December 13, 2026"], a: 2 },
      { q: "Where is the ceremony?", options: ["Mallory Square", "Smathers Beach, Entrance 8", "Martin's on Duval", "The Southernmost Point"], a: 1 },
      { q: "What is the wedding hashtag?", options: ["#KeyWestKeywells", "#ToniAndMatthew", "#KeywellWedding", "#KeyWestWeddingWeekend"], a: 0 }
    ]}
  ],

  // ---------- CHALLENGES ----------
  // Guests tap to mark done and earn points (honor system).
  challengeCats: [
    { id: "gd", name: "Grateful Dead & Musical Madness", icon: "🌹" },
    { id: "kw", name: "Only in Key West", icon: "🐓" },
    { id: "cr", name: "Creative Weekend Challenges", icon: "🎬" },
    { id: "bb", name: "Bikini Bottom Adventures", icon: "🍍" },
    { id: "pw", name: "Prestige Worldwide", icon: "🛥️" },
    { id: "mem", name: "Wedding Weekend Memories", icon: "💍" }
  ],
  // Party Points challenges (all weekend). Evidence stays on the guest's phone. Add, edit or delete lines freely.
  challenges: [
    { id: "P01", cat: "gd", title: "Find someone wearing a Grateful Dead T-shirt.", points: 10, ev: "Photo", icon: "🌹" },
    { id: "P02", cat: "gd", title: "Find Grateful Dead imagery associated with Dead Fest.", points: 10, ev: "Photo", icon: "🌹" },
    { id: "P03", cat: "gd", title: "Find someone who attended a Grateful Dead concert while Jerry Garcia was alive.", points: 30, ev: "Photo or video", icon: "🌹" },
    { id: "P04", cat: "gd", title: "Get a stranger to sing a Grateful Dead song with you.", points: 25, ev: "Video", icon: "🌹" },
    { id: "P05", cat: "gd", title: "Get a stranger to sing a SpongeBob SquarePants song with you.", points: 25, ev: "Video", icon: "🌹" },
    { id: "P06", cat: "gd", title: "Get three strangers to sing a song together with you.", points: 30, ev: "Video", icon: "🌹" },
    { id: "P07", cat: "gd", title: "Sing a Christmas song in public.", points: 15, ev: "Video", icon: "🌹" },
    { id: "P08", cat: "gd", title: "Record a short clip of live music where permitted.", points: 10, ev: "Video", icon: "🌹" },
    { id: "P09", cat: "gd", title: "Attend a Grateful Dead-themed live performance.", points: 20, ev: "Photo", icon: "🌹" },
    { id: "P10", cat: "gd", title: "Find a musician performing a song you recognize and sing along.", points: 15, ev: "Video", icon: "🌹" },
    { id: "P11", cat: "gd", title: "Dance to live music with another wedding guest.", points: 15, ev: "Video", icon: "🌹" },
    { id: "P12", cat: "gd", title: "Get a musician to play or dedicate your requested song.", points: 25, ev: "Video", icon: "🌹" },
    { id: "P13", cat: "kw", title: "Photograph a free-roaming Key West rooster.", points: 10, ev: "Photo", icon: "🐓" },
    { id: "P14", cat: "kw", title: "Find a Conch Republic flag.", points: 5, ev: "Photo", icon: "🐓" },
    { id: "P15", cat: "kw", title: "Find a pirate statue and pose with it.", points: 10, ev: "Photo", icon: "🐓" },
    { id: "P16", cat: "kw", title: "Find an actual lobster trap.", points: 5, ev: "Photo", icon: "🐓" },
    { id: "P17", cat: "kw", title: "Find a life preserver displaying a boat's name.", points: 5, ev: "Photo", icon: "🐓" },
    { id: "P18", cat: "kw", title: "Photograph a pelican.", points: 15, ev: "Photo", icon: "🐓" },
    { id: "P19", cat: "kw", title: "Take a photograph with a giant anchor.", points: 10, ev: "Photo", icon: "🐓" },
    { id: "P20", cat: "kw", title: "Find Santa Claus wearing tropical clothing.", points: 10, ev: "Photo", icon: "🐓" },
    { id: "P21", cat: "kw", title: "Find a Christmas-decorated palm tree.", points: 5, ev: "Photo", icon: "🐓" },
    { id: "P22", cat: "kw", title: "Find a sign or decoration featuring a mermaid.", points: 10, ev: "Photo", icon: "🐓" },
    { id: "P23", cat: "kw", title: "Find a holiday decoration featuring a sea creature.", points: 15, ev: "Photo", icon: "🐓" },
    { id: "P24", cat: "kw", title: "Find a sign advertising authentic Key lime pie.", points: 5, ev: "Photo", icon: "🐓" },
    { id: "P25", cat: "kw", title: "Find something featuring Ernest Hemingway.", points: 5, ev: "Photo", icon: "🐓" },
    { id: "P26", cat: "kw", title: "Find a menorah or Hanukkah decoration.", points: 20, ev: "Photo", icon: "🐓" },
    { id: "P27", cat: "kw", title: "Find an unconventional Christmas tree, excluding the three official Harbor Walk trees.", points: 10, ev: "Photo", icon: "🐓" },
    { id: "P28", cat: "kw", title: "Find and photograph a six-toed cat without disturbing the animal.", points: 30, ev: "Photo", icon: "🐓" },
    { id: "P29", cat: "kw", title: "Eat a piece of Key lime pie.", points: 10, ev: "Photo", icon: "🐓" },
    { id: "P30", cat: "kw", title: "Watch a Key West sunset.", points: 10, ev: "Photo", icon: "🐓" },
    { id: "P31", cat: "kw", title: "Photograph a colorful Key West house.", points: 5, ev: "Photo", icon: "🐓" },
    { id: "P32", cat: "kw", title: "Find a bicycle decorated for Christmas.", points: 15, ev: "Photo", icon: "🐓" },
    { id: "P33", cat: "kw", title: "Find a humorous Key West bumper sticker or sign.", points: 10, ev: "Photo", icon: "🐓" },
    { id: "P34", cat: "kw", title: "Photograph yourself enjoying a coconut drink.", points: 15, ev: "Photo", icon: "🐓" },
    { id: "P35", cat: "kw", title: "Find an item made from a conch shell.", points: 10, ev: "Photo", icon: "🐓" },
    { id: "P36", cat: "kw", title: "Photograph a rainbow flag in Key West.", points: 5, ev: "Photo", icon: "🐓" },
    { id: "P37", cat: "kw", title: "Find a street performer and enjoy their performance.", points: 10, ev: "Photo or video", icon: "🐓" },
    { id: "P38", cat: "cr", title: "Create a tropical Christmas card photograph with wedding guests.", points: 10, ev: "Photo", icon: "🎬" },
    { id: "P39", cat: "cr", title: "Recreate the Beatles' Abbey Road album cover on a safe pedestrian path.", points: 15, ev: "Photo", icon: "🎬" },
    { id: "P40", cat: "cr", title: "Create a 15-second commercial advertising Key West.", points: 20, ev: "Video", icon: "🎬" },
    { id: "P41", cat: "cr", title: "Create a ridiculous family album cover.", points: 15, ev: "Photo", icon: "🎬" },
    { id: "P42", cat: "cr", title: "Record your own special wedding toast to Matthew and Toni.", points: 10, ev: "Video", icon: "🎬" },
    { id: "P43", cat: "cr", title: "Take a creative photograph that perfectly captures the spirit of Key West.", points: 15, ev: "Photo", icon: "🎬" },
    { id: "P44", cat: "cr", title: "Recreate an old family photograph using wedding guests.", points: 20, ev: "Photo", icon: "🎬" },
    { id: "P45", cat: "cr", title: "Take a photograph featuring three generations of the family, if available.", points: 15, ev: "Photo", icon: "🎬" },
    { id: "P46", cat: "cr", title: "Make a fake movie poster featuring wedding guests.", points: 20, ev: "Photo", icon: "🎬" },
    { id: "P47", cat: "cr", title: "Record a short mock travel documentary about Key West.", points: 25, ev: "Video", icon: "🎬" },
    { id: "P48", cat: "cr", title: "Take a photograph with someone from each side of the family.", points: 15, ev: "Photo", icon: "🎬" },
    { id: "P49", cat: "cr", title: "Create a dramatic slow-motion entrance video.", points: 15, ev: "Video", icon: "🎬" },
    { id: "P50", cat: "cr", title: "Get a photograph with every attending member of the wedding family, individually or together.", points: 30, ev: "Photos", icon: "🎬" },
    { id: "P51", cat: "cr", title: "Use the wedding app photo booth five times.", points: 15, ev: "Tracked by the app", icon: "🎬", auto: "booth5" },
    { id: "P52", cat: "cr", title: "Recreate a famous movie scene with another wedding guest.", points: 25, ev: "Video", icon: "🎬" },
    { id: "c3", cat: "cr", title: "Make a toast in a funny accent.", points: 25, ev: "Video", icon: "🎬" },
    { id: "c6", cat: "cr", title: "Photo booth with 5+ people.", points: 20, ev: "Photo", icon: "🎬" },
    { id: "P53", cat: "bb", title: "Find someone wearing a SpongeBob-themed shirt or accessory.", points: 20, ev: "Photo", icon: "🍍" },
    { id: "P54", cat: "bb", title: "Find a pineapple and pose as if it is your home.", points: 10, ev: "Photo", icon: "🍍" },
    { id: "P55", cat: "bb", title: "Order a burger and present it as your own Krabby Patty.", points: 15, ev: "Photo", icon: "🍍" },
    { id: "P56", cat: "bb", title: "Recreate SpongeBob's famous imagination pose with your hands.", points: 10, ev: "Photo", icon: "🍍" },
    { id: "P57", cat: "bb", title: "Find something resembling Patrick Star.", points: 10, ev: "Photo", icon: "🍍" },
    { id: "P58", cat: "bb", title: "Find something resembling Squidward.", points: 15, ev: "Photo", icon: "🍍" },
    { id: "P59", cat: "bb", title: "Perform your best SpongeBob laugh.", points: 10, ev: "Video", icon: "🍍" },
    { id: "P60", cat: "bb", title: "Perform your best Patrick Star impression.", points: 10, ev: "Video", icon: "🍍" },
    { id: "P61", cat: "bb", title: "Find a jellyfish illustration, decoration or souvenir.", points: 15, ev: "Photo", icon: "🍍" },
    { id: "P62", cat: "bb", title: "Get two wedding guests to recreate SpongeBob and Patrick's friendship.", points: 15, ev: "Photo or video", icon: "🍍" },
    { id: "P63", cat: "bb", title: "Record a Goofy Goober dance performance.", points: 20, ev: "Video", icon: "🍍" },
    { id: "P64", cat: "bb", title: "Get a stranger to do their best SpongeBob character impression.", points: 25, ev: "Video", icon: "🍍" },
    { id: "P65", cat: "bb", title: "Create a photograph featuring five objects that could belong in Bikini Bottom.", points: 25, ev: "Photo", icon: "🍍" },
    { id: "P66", cat: "bb", title: "Find a real or decorative squirrel and declare that you found Sandy Cheeks.", points: 15, ev: "Photo", icon: "🍍" },
    { id: "P67", cat: "bb", title: "Recreate a SpongeBob meme using wedding guests.", points: 25, ev: "Photo", icon: "🍍" },
    { id: "P68", cat: "bb", title: "Record an enthusiastic \"I'm Ready!\" video before a family activity.", points: 5, ev: "Video", icon: "🍍" },
    { id: "P69", cat: "bb", title: "Find a sponge souvenir or natural sea sponge.", points: 10, ev: "Photo", icon: "🍍" },
    { id: "P70", cat: "pw", title: "Recreate the Step Brothers movie poster with another wedding guest.", points: 25, ev: "Photo", icon: "🛥️" },
    { id: "P71", cat: "pw", title: "Perform the \"Did We Just Become Best Friends?\" moment with someone.", points: 15, ev: "Video", icon: "🛥️" },
    { id: "P72", cat: "pw", title: "Recreate the movie's memorable karate practice using safe, exaggerated movements.", points: 15, ev: "Video", icon: "🛥️" },
    { id: "P73", cat: "pw", title: "Recreate the Step Brothers interview look using sunglasses and formal clothing or imaginative substitutes.", points: 15, ev: "Photo", icon: "🛥️" },
    { id: "P74", cat: "pw", title: "Deliver a 15-second sales pitch for Prestige Worldwide.", points: 20, ev: "Video", icon: "🛥️" },
    { id: "P75", cat: "pw", title: "Create a homemade Prestige Worldwide business card or logo.", points: 15, ev: "Photo", icon: "🛥️" },
    { id: "P76", cat: "pw", title: "Recreate the Step Brothers matching sweater photograph. Improvise if necessary.", points: 20, ev: "Photo", icon: "🛥️" },
    { id: "P77", cat: "pw", title: "Find a boat worthy of the Prestige Worldwide fleet and pose with it.", points: 15, ev: "Photo", icon: "🛥️" },
    { id: "P78", cat: "pw", title: "Perform an imaginary drum solo without touching anyone else's property.", points: 15, ev: "Video", icon: "🛥️" },
    { id: "P79", cat: "pw", title: "Record a short a cappella performance inspired by the Catalina Wine Mixer.", points: 25, ev: "Video", icon: "🛥️" },
    { id: "P80", cat: "pw", title: "Get another wedding guest to participate in a fake business meeting for Prestige Worldwide.", points: 20, ev: "Video", icon: "🛥️" },
    { id: "P81", cat: "pw", title: "Find a bunk bed or bunk bed illustration and celebrate how much room there is for activities.", points: 20, ev: "Photo", icon: "🛥️" },
    { id: "P82", cat: "pw", title: "Perform a dramatic slow-motion best-friend high five.", points: 10, ev: "Video", icon: "🛥️" },
    { id: "P83", cat: "pw", title: "Get a willing stranger to identify the Step Brothers movie from your reenactment.", points: 25, ev: "Video", icon: "🛥️" },
    { id: "P84", cat: "pw", title: "Recreate a favorite Step Brothers scene with at least two other family members.", points: 30, ev: "Video", icon: "🛥️" },
    { id: "P85", cat: "pw", title: "Photograph yourself with a glass of wine, grape juice or another beverage and declare it the Catalina Wine Mixer.", points: 10, ev: "Photo", icon: "🛥️" },
    { id: "P86", cat: "pw", title: "Produce an original 20-second Prestige Worldwide promotional video.", points: 30, ev: "Video", icon: "🛥️" },
    { id: "P87", cat: "mem", title: "Take a photograph with the bride.", points: 10, ev: "Photo", icon: "💍" },
    { id: "P88", cat: "mem", title: "Take a photograph with the groom.", points: 10, ev: "Photo", icon: "💍" },
    { id: "P89", cat: "mem", title: "Take a photograph with both newlyweds.", points: 15, ev: "Photo", icon: "💍" },
    { id: "P90", cat: "mem", title: "Capture a candid moment of the newlyweds laughing.", points: 15, ev: "Photo", icon: "💍" },
    { id: "P91", cat: "mem", title: "Participate in the family kayaking excursion.", points: 20, ev: "Photo", icon: "💍" },
    { id: "P92", cat: "mem", title: "Take a photograph featuring at least four siblings or blended-family siblings.", points: 20, ev: "Photo", icon: "💍" },
    { id: "P93", cat: "mem", title: "Share a favorite memory involving Matthew or Toni on video.", points: 20, ev: "Video", icon: "💍" },
    { id: "P94", cat: "mem", title: "Record a congratulatory message for the newlyweds to watch after the weekend.", points: 15, ev: "Video", icon: "💍" },
    { id: "P95", cat: "mem", title: "Find something representing love in an unexpected place.", points: 15, ev: "Photo", icon: "💍" },
    { id: "P96", cat: "mem", title: "Take a family photograph at the beach.", points: 10, ev: "Photo", icon: "💍" },
    { id: "P97", cat: "mem", title: "Capture a photograph of a wedding guest laughing uncontrollably.", points: 15, ev: "Photo", icon: "💍" },
    { id: "P98", cat: "mem", title: "Recreate a photograph taken earlier in the weekend with different poses.", points: 15, ev: "Photo", icon: "💍" },
    { id: "P99", cat: "mem", title: "Make a funny wedding-themed photo booth image.", points: 10, ev: "Photo", icon: "💍" },
    { id: "P100", cat: "mem", title: "Record a short video explaining your favorite moment of the wedding weekend.", points: 20, ev: "Video", icon: "💍" },
    { id: "c1", cat: "mem", title: "Dance with the couple.", points: 20, ev: "Photo", icon: "💍" },
    { id: "c5", cat: "mem", title: "Hug someone from the other side's family.", points: 10, ev: "Photo", icon: "💍" },
    { id: "c7", cat: "mem", title: "Write a wish for the couple on the guest board.", points: 10, ev: "Photo", icon: "💍" }
  ],

  // The scavenger hunt is NOT here on purpose: it lives encrypted in hunt.enc.json (see README).
};
