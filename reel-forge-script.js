(() => {
  /* OWNER SETTINGS:
     - AI mode is optional and hidden by default.
     - Users enable AI mode manually via #rf-mode and provide their own API key. */
  const RF_CONFIG = {
    provider: "gemini",
    key: "",
    model: "",
    base: "",
    proxy: "",
    limit: 8
  };

  const $ = (id) => document.getElementById(id);
  const on = (id, ev, fn) => {
    const elNode = $(id);
    if (elNode) elNode.addEventListener(ev, fn);
  };
  const val = (id, fallback = "") => {
    const elNode = $(id);
    return elNode ? elNode.value : fallback;
  };
  const checked = (id) => Boolean($(id)?.checked);
  const show = (id, visible, displayVal = "block") => {
    const elNode = $(id);
    if (elNode) elNode.style.display = visible ? displayVal : "none";
  };

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const copyArr = [...arr];
    for (let i = copyArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copyArr[i], copyArr[j]] = [copyArr[j], copyArr[i]];
    }
    return copyArr;
  };
  const cap = (str) => (str ? str.charAt(0).toUpperCase() + str.slice(1) : "");
  const clean = (str) => (str || "").replace(/\s+/g, " ").trim();

  let CUR = 30;
  let LINK = null;
  let RES = null;
  let PB = null;
  let IMGS = [];
  let SA = null;

  const rep = (str, topic) =>
    String(str ?? "").split("{t}").join(topic).split("{s}").join(CUR);

  const STYLES = {
    "Photorealistic": "ultra-realistic, 4K, shallow depth of field",
    "3D animation": "stylized 3D animation, vibrant colors, smooth motion",
    "Anime": "anime style, cel-shaded, painterly backgrounds",
    "Surreal": "surreal dreamlike visuals, floating objects, soft haze",
    "Claymation": "claymation stop-motion look, handmade textures",
    "Retro film": "retro 16mm film grain, warm faded colors"
  };
  const DEFAULT_STYLE = "clean modern visuals, natural motion, crisp focus";

  const TONES = {
    cin: { light: "dramatic cinematic lighting, deep contrast", audio: "Epic cinematic build with a bass hit on the hook" },
    fun: { light: "bright punchy colors, playful lighting", audio: "Upbeat quirky track or a trending comedic sound" },
    edu: { light: "clean bright natural lighting", audio: "Light lo-fi beat, low volume under the voiceover" },
    ins: { light: "warm golden-hour light", audio: "Uplifting piano and strings that swell at the end" },
    mys: { light: "moody low-key lighting, drifting fog", audio: "Dark ambient pulse with a sudden stop before the reveal" },
    lux: { light: "soft glossy studio lighting, elegant reflections", audio: "Smooth minimal house or jazz-lounge beat" }
  };

  const CAMS = [
    "slow push-in",
    "handheld tracking shot",
    "smooth 180° orbit",
    "low-angle dolly forward",
    "overhead top-down shot",
    "macro close-up",
    "whip pan transition",
    "slow-motion pull-back"
  ];

  const F = [
    {
      title: "The {t} Myth, Busted",
      format: "Myth vs truth",
      cta: "Follow for more truths about {t}.",
      hooks: ["Everyone gets {t} wrong. Here’s the truth in {s} seconds.", "Stop believing this myth about {t}.", "The biggest lie about {t}, and what actually works."],
      shots: [
        ["A person freezes mid-action and stares at the camera, shocked", "Hold up. Most people get this wrong.", "STOP SCROLLING"],
        ["A confident person doing the common but wrong thing related to {t}", "Everyone says to do it the old way.", "THE MYTH"],
        ["The wrong approach to {t} visibly failing, with a dramatic crack or glitch", "But here’s why it falls apart.", "WHY IT FAILS"],
        ["The correct approach to {t} shown clearly in a clean, bright scene", "The real answer is simpler than you think.", "THE TRUTH"],
        ["The same person smiling with results, pointing at the camera", "Try it today and tell me how it goes.", "TRY IT TODAY"]
      ]
    },
    {
      title: "A Day in the Life of {t}",
      format: "POV story",
      cta: "Comment “MORE” for part two.",
      hooks: ["POV: you finally understand {t}.", "Spend {s} seconds with me and see {t} differently.", "This is what {t} really looks like from the inside."],
      shots: [
        ["First-person view waking up with a sense of purpose, hands in frame", "Every great day with {t} starts the same way.", "POV: YOU"],
        ["First-person view doing the first key task of {t}, detailed and tactile", "Step one: get the basics right.", "STEP 1"],
        ["A small obstacle appears and the hands adapt quickly", "Then something goes wrong. That’s normal.", "PLOT TWIST"],
        ["First-person view solving the problem, a satisfying moment of progress", "This is the moment it all clicks.", "IT CLICKS"],
        ["Sunset wide shot of the character looking proud and calm", "That’s the whole secret behind {t}.", "SAVE THIS"]
      ]
    },
    {
      title: "3 Things Nobody Tells You About {t}",
      format: "Quick list",
      cta: "Send this to someone who needs it.",
      hooks: ["3 things nobody tells you about {t}.", "I wish I knew these 3 things about {t} sooner.", "Number 3 about {t} will surprise you."],
      shots: [
        ["A mysterious glowing number 3 floating over a hand holding something related to {t}", "Three things nobody tells you about {t}.", "3 SECRETS"],
        ["Fast visual of the first secret about {t}, bold and simple", "One: start smaller than you think.", "#1"],
        ["Visual of the second secret, a clever detail revealed in close-up", "Two: consistency beats intensity.", "#2"],
        ["Visual of the third secret, the most surprising, with a dramatic reveal", "Three: the shortcut everyone ignores.", "#3 (THE BEST)"],
        ["Quick montage of all three ideas ending on the character smiling", "Save this so you don’t forget.", "SAVE + SHARE"]
      ]
    },
    {
      title: "Before and After: {t}",
      format: "Transformation",
      cta: "Follow to see the full process.",
      hooks: ["This is what {t} did in 30 days.", "Before and after {t}. Wait for the end.", "Same person, same place, but {t} changed everything."],
      shots: [
        ["A dull, gray, messy ‘before’ scene representing life without {t}", "This is where things started.", "BEFORE"],
        ["Time-lapse of the first effort with {t}, fast cuts, small details", "Day one felt impossible.", "DAY 1"],
        ["Montage of repeated small actions, calendar pages flipping", "But I kept showing up.", "DAY 15"],
        ["The scene transforms, colors become vivid and warm", "And then everything changed.", "DAY 30"],
        ["A bright ‘after’ scene, the same person confident and relaxed", "If I can do it, so can you.", "AFTER"]
      ]
    },
    {
      title: "The Twist in {t}",
      format: "Mini story with twist",
      cta: "Share your own twist in the comments.",
      hooks: ["She thought {t} was simple. Then this happened.", "Nobody saw this twist about {t} coming.", "A tiny mistake with {t} changed everything."],
      shots: [
        ["A calm everyday scene introducing a character interested in {t}", "She was sure she had it all figured out.", "IT STARTED SIMPLE"],
        ["The character confidently starts, one small detail goes unnoticed in the background", "Everything was going perfectly.", "SO FAR, SO GOOD"],
        ["A sudden surprising event interrupts, with a dramatic zoom on the character’s face", "Until one thing went wrong.", "THEN THIS"],
        ["The character reacts, then discovers a hidden insight about {t}", "That’s when she learned the real rule.", "THE TWIST"],
        ["Wide shot, the character walks away stronger and wiser", "Now she never does it the old way.", "LESSON LEARNED"]
      ]
    },
    {
      title: "Top 3 {t} Mistakes",
      format: "Mistakes countdown",
      cta: "Which one have you made? Comment below.",
      hooks: ["Stop making these 3 mistakes with {t}.", "If you do this with {t}, you’re losing time.", "3 {t} mistakes I see every single day."],
      shots: [
        ["A red warning symbol flashing behind a person looking at something related to {t}", "Stop making these three mistakes.", "3 MISTAKES"],
        ["A person making a rushed, careless choice in {t}, shown with a red X", "Mistake three: rushing without a plan.", "MISTAKE #3"],
        ["A person copying others blindly, tiny mirrors repeating the same action", "Mistake two: copying without understanding.", "MISTAKE #2"],
        ["A person ignoring clear results, a dashboard or sign visibly flashing", "Mistake one: never checking what works.", "MISTAKE #1"],
        ["The same person now doing it right, a green check appears", "Fix these and watch {t} improve.", "FIX IT"]
      ]
    },
    {
      title: "{t} in {s} Seconds",
      format: "Explainer",
      cta: "Follow for a new {t} tip every day.",
      hooks: ["Learn {t} in {s} seconds.", "{t}, explained so a 10-year-old gets it.", "Here’s {t} in the simplest way possible."],
      shots: [
        ["A bold question mark morphing into a symbol of {t}", "What is {t}? Let’s break it down.", "{t} IN {s} SEC"],
        ["A simple visual metaphor for how {t} works, objects connecting step by step", "Think of it like building blocks.", "THE BASICS"],
        ["A close-up of a key detail of {t} highlighted with a glowing outline", "Here’s the part most people miss.", "KEY IDEA"],
        ["A real-world example of {t} in action, smooth and easy to follow", "And here’s how it looks in real life.", "EXAMPLE"],
        ["A confident person giving a thumbs up in front of a clean background", "Now you can explain it to anyone.", "SAVE FOR LATER"]
      ]
    },
    {
      title: "What If {t} Was Everywhere?",
      format: "What-if concept",
      cta: "Would you want this world? Tell me below.",
      hooks: ["What if {t} was everywhere?", "Imagine a world built around {t}.", "Welcome to a world where {t} is everything."],
      shots: [
        ["Slow reveal of a futuristic city skyline subtly shaped by the idea of {t}", "What if {t} was part of everyday life?", "WHAT IF…"],
        ["Street-level view, people using {t} naturally in daily routines", "Mornings would look completely different.", "MORNING"],
        ["Inside a home or workplace, objects transformed by {t}", "Work would feel effortless.", "WORK"],
        ["A bustling evening scene, glowing lights, people celebrating", "And evenings would be full of life.", "EVENING"],
        ["The camera pulls back to reveal the whole world, then cuts to the viewer’s real room", "Maybe it starts with you.", "START TODAY"]
      ]
    },
    {
      title: "Hidden Gem: {t}",
      format: "Discovery reveal",
      cta: "Save this for later and tag a friend.",
      hooks: ["I found the best-kept secret in {t}.", "Nobody talks about this side of {t}.", "You’ve been missing this part of {t}."],
      shots: [
        ["A character pushes aside a curtain or branch to reveal a glowing hint of {t}", "I almost walked right past it.", "HIDDEN GEM"],
        ["Slow reveal of the first impressive detail of {t}, textures in sharp focus", "Look at the detail here.", "LOOK CLOSER"],
        ["The character touches or tries it, a genuine surprised reaction", "It was better than I expected.", "WOW"],
        ["Wide establishing shot showing the full scale of {t}", "And this is the whole picture.", "THE FULL VIEW"],
        ["The character looks back at the camera and smiles", "Go before everyone else does.", "GO NOW"]
      ]
    },
    {
      title: "The {s}-Second {t} Challenge",
      format: "Challenge",
      cta: "Try it and tag me with your result.",
      hooks: ["Can I master {t} in {s} seconds?", "I gave myself {s} seconds for {t}. Watch.", "Timer starts now: {t}."],
      shots: [
        ["A countdown timer glows on a phone screen next to materials for {t}", "{s} seconds. Starting now.", "{s}s TIMER"],
        ["Fast hands-on action beginning the {t} task, close-up of hands", "First, get the foundation right.", "GO!"],
        ["A small mistake happens and is quickly corrected, the timer keeps ticking", "Oops. Fix it fast.", "20 SEC LEFT"],
        ["Final push, the character focused, sweat or steam adds energy", "Almost there. Last details.", "5 SEC LEFT"],
        ["The timer hits zero, the result is revealed in a clean close-up", "Done. Can you beat that?", "TIME!"]
      ]
    },
    {
      title: "Beginner vs Pro: {t}",
      format: "Comparison",
      cta: "Which one are you? Comment below.",
      hooks: ["Beginner vs pro: {t} edition.", "Here’s how a pro handles {t}.", "Same task, very different result."],
      shots: [
        ["Split screen, left a nervous beginner, right a calm professional, both facing {t}", "Same task. Two very different approaches.", "BEGINNER vs PRO"],
        ["Left: messy, rushed start. Right: organised preparation", "The pro prepares before starting.", "PREP"],
        ["Left: struggles and doubts. Right: steady, precise movements", "The pro focuses on one thing at a time.", "FOCUS"],
        ["Left: unfinished. Right: clean result of {t}", "Look at the difference in the result.", "RESULT"],
        ["The beginner nods and starts copying the pro’s habits", "You can learn this too.", "LEARN IT"]
      ]
    },
    {
      title: "Behind the Scenes of {t}",
      format: "Behind the scenes",
      cta: "Want the full breakdown? Follow along.",
      hooks: ["What really happens behind the scenes of {t}.", "You only see the final result of {t}, not this.", "The messy truth behind {t}."],
      shots: [
        ["A closed door or curtain opens to reveal the hidden workspace for {t}", "Here’s what you never see.", "BEHIND THE SCENES"],
        ["Close-ups of tools, notes and raw materials for {t} on a messy table", "It starts with a lot of mess.", "THE MESS"],
        ["Time-lapse of hard work, hands moving, notes crossed out", "Most of it is trial and error.", "TRIAL + ERROR"],
        ["A final check, the character holding up a polished result", "Then everything finally comes together.", "THE RESULT"],
        ["The character shuts the laptop or lights, relaxed and satisfied", "That’s the real process behind {t}.", "REAL PROCESS"]
      ]
    },
    {
      title: "{t} Tier List",
      format: "Tier list",
      cta: "Disagree? Tell me your ranking.",
      hooks: ["Ranking everything about {t}.", "My honest {t} tier list.", "S-tier to F-tier: {t}."],
      shots: [
        ["A floating tier-list board S, A, B, C, F appears in a clean room with items for {t}", "Let’s rank {t} honestly.", "TIER LIST"],
        ["An item related to {t} slides smoothly into the S row with a glow", "This one is easily S-tier.", "S TIER"],
        ["Another item lands in the middle row with a small nod", "This one is solid but not special.", "B TIER"],
        ["An item drops hard into the bottom row, dust puff", "And this one? Skip it.", "F TIER"],
        ["The character crosses arms, confident, in front of the finished board", "Agree or disagree?", "YOUR TURN"]
      ]
    },
    {
      title: "Real Talk About {t}",
      format: "Storytime",
      cta: "Follow for honest takes on {t}.",
      hooks: ["Real talk about {t}.", "I need to be honest about {t}.", "Nobody warned me about this with {t}."],
      shots: [
        ["The character sits close to the camera in a quiet, natural-lit room", "Okay, I need to be honest with you.", "REAL TALK"],
        ["Slow cutaway of the character’s earlier struggle with {t}", "When I started with {t}, I failed a lot.", "MY STORY"],
        ["The character looks down, then up, a moment of realisation", "Then I changed one thing.", "THE SHIFT"],
        ["Bright scene of the character making steady progress with {t}", "And everything started to work.", "PROGRESS"],
        ["The character leans in to the camera and smiles", "If you’re stuck, keep going.", "KEEP GOING"]
      ]
    },
    {
      title: "{t} on a Budget",
      format: "Budget vs luxury",
      cta: "Save this and share it with a friend.",
      hooks: ["{t} on a tiny budget.", "Cheap vs expensive {t}: can you tell?", "How to do {t} without spending much."],
      shots: [
        ["Two tables, one plain and cheap, one polished and expensive, both set for {t}", "Can you tell which one costs more?", "CHEAP vs LUXURY"],
        ["Close-up of the budget version being prepared with smart improvisation", "Smart choices make it work.", "BUDGET WIN"],
        ["Close-up of the expensive version, glossy and perfect", "The costly version looks great too.", "LUXURY"],
        ["Side-by-side reveal of both results, nearly identical", "The difference is tiny.", "SAME RESULT"],
        ["The character pockets money with a satisfied grin", "Spend less. Get the same result.", "SAVE MONEY"]
      ]
    },
    {
      title: "Satisfying {t}",
      format: "Oddly satisfying",
      cta: "Follow for more satisfying videos.",
      hooks: ["This {t} video is weirdly satisfying.", "Watch till the end. {t} done perfectly.", "The most satisfying part of {t}."],
      shots: [
        ["Extreme macro of raw materials for {t} in perfect arrangement", "Watch this closely.", "SATISFYING"],
        ["Slow smooth motion of the first process step, glossy surfaces", "Smooth. Precise. Calm.", "STEP 1"],
        ["Repeating pattern in slow motion, perfect symmetry", "Every movement is exact.", "PERFECT"],
        ["Final touch drops into place with a soft impact", "And then the last piece.", "THE FINISH"],
        ["Hero shot of the finished {t} result, rotating slowly", "Beautiful, right?", "DONE"]
      ]
    },
    {
      title: "Questions About {t}, Answered",
      format: "Rapid-fire FAQ",
      cta: "Drop your question and I’ll answer it.",
      hooks: ["Answering your top questions about {t}.", "Quick answers about {t}. Ready?", "You asked, I answered: {t}."],
      shots: [
        ["The character stands in front of floating question marks related to {t}", "Quick answers. No fluff.", "FAQ"],
        ["Quick cut: the character answers the first question with a clear hand gesture", "Is it hard? Not if you start small.", "Q1"],
        ["Quick cut: the character shows the second answer with a simple object", "Does it cost a lot? Less than you think.", "Q2"],
        ["Quick cut: the character gives the third answer, nodding at the camera", "How long does it take? Start with ten minutes.", "Q3"],
        ["The question marks dissolve, the character points at the camera", "Ask your own question below.", "ASK ME"]
      ]
    },
    {
      title: "{t} Checklist",
      format: "Checklist",
      cta: "Save this checklist for later.",
      hooks: ["Your {t} checklist in {s} seconds.", "Do these 4 things before you start {t}.", "Don’t start {t} without this checklist."],
      shots: [
        ["A clipboard checklist appears in a clean workspace, a pen clicks", "Here’s your checklist for {t}.", "CHECKLIST"],
        ["Close-up of a pen ticking the first box, matching visual of {t}", "One: know your goal.", "✔ 1"],
        ["The second tick, the character preparing tools", "Two: prepare what you need.", "✔ 2"],
        ["The third and fourth ticks in quick succession", "Three: start small. Four: review often.", "✔ 3 + 4"],
        ["The completed checklist held up to the camera, bright light", "Now you’re ready.", "READY"]
      ]
    },
    {
      title: "Then vs Now: {t}",
      format: "Then vs now",
      cta: "What changed for you? Comment below.",
      hooks: ["{t}: then vs now.", "How much {t} has changed.", "Remember when {t} looked like this?"],
      shots: [
        ["Sepia nostalgic scene representing the old way of {t}", "This is how {t} used to be.", "THEN"],
        ["Slow zoom on old tools and slow methods", "It took hours and a lot of patience.", "THE OLD WAY"],
        ["A smooth transition, a pulse of light turning old into new", "Then everything changed.", "THE SHIFT"],
        ["Crisp bright modern scene of {t}, fast and easy", "Now it takes minutes.", "NOW"],
        ["Both worlds side by side, the character smiling between them", "Progress is incredible.", "WHAT’S NEXT?"]
      ]
    },
    {
      title: "One {t} Tip That Changes Everything",
      format: "Single tip",
      cta: "Follow for one practical tip every day.",
      hooks: ["One tip for {t} that changes everything.", "If you only learn one thing about {t}, make it this.", "This tiny {t} tip saves hours."],
      shots: [
        ["A glowing lightbulb flickers above the character’s head while looking at {t}", "If you only learn one thing about {t}…", "ONE TIP"],
        ["The character tries the usual approach, it feels slow and clumsy", "Most people overcomplicate it.", "THE PROBLEM"],
        ["Close-up of the key tip being applied, a clear moment of change", "Do this instead.", "THE TIP"],
        ["The result of {t} improves visibly, faster and neater", "It takes half the effort.", "THE RESULT"],
        ["The character gives a confident nod to camera", "Try it today.", "TRY IT"]
      ]
    }
  ];

  const GMAP = ["edu", "vlog", "edu", "insp", "story", "edu", "edu", "scifi", "vlog", "comedy", "comedy", "edu", "comedy", "emotional", "ad", "ad", "edu", "edu", "emotional", "insp"];
  F.forEach((item, idx) => {
    item.g = GMAP[idx];
  });

  F.push(
    { g: "comedy", title: "Everything Goes Wrong With {t}", format: "Comedy: escalation", cta: "Tag someone who has done this.", hooks: ["I tried {t} and it went very wrong.", "Never try {t} on a Monday.", "This is how {t} really goes."], shots: [["A confident person cracks their knuckles, ready to try {t}", "How hard can {t} be?", "FAMOUS LAST WORDS"], ["First attempt at {t}: a small accident, exaggerated surprised face", "Okay. That was just practice.", "ATTEMPT 1"], ["Second attempt, a bigger mess, objects flying, person frozen in disbelief", "Totally under control.", "ATTEMPT 2"], ["Third attempt, perfect for one second, then something comical collapses", "And then, perfection!", "ATTEMPT 3"], ["The person sits in the chaos, deadpan stare into the camera, holding a tiny trophy", "I’ll try again tomorrow.", "TO BE CONTINUED"]] },
    { g: "comedy", title: "Me vs {t}", format: "Comedy: expectation vs reality", cta: "Which one is you? Comment below.", hooks: ["Expectation vs reality: {t}.", "What I planned vs what happened with {t}.", "How {t} looks online vs real life."], shots: [["Split screen: left a glamorous dream version of {t}, right an ordinary room", "This is what I expected.", "EXPECTATION"], ["Left: heroic slow-motion pose with sparkles. Right: person tripping over a cable", "So close.", "THE PLAN"], ["Left: cheering applause. Right: a pet quietly judging the person", "Everyone was supportive.", "THE CROWD"], ["Left: perfect result of {t}. Right: a lopsided, funny, barely recognisable result", "Here’s the final result.", "REALITY"], ["The person proudly presents the lopsided result with a huge smile", "Still counts. Ten out of ten.", "STILL WINNING"]] },
    { g: "romance", title: "A Love Story Through {t}", format: "Romance: meet-cute", cta: "Tag your person.", hooks: ["Some love stories start with {t}.", "They met over {t} and nothing was the same.", "It began with a glance and a little {t}."], shots: [["Two strangers notice each other across a softly lit place connected to {t}, brief eye contact", "Some moments change everything.", "THE FIRST LOOK"], ["Their hands touch reaching for the same item related to {t}, both smile shyly", "A small accident. A big spark.", "MEET-CUTE"], ["They laugh and walk side by side in warm light, gentle camera follow", "Hours felt like minutes.", "CONNECTION"], ["A quiet pause, one hands the other a small gift linked to {t}", "That’s when they knew.", "THE MOMENT"], ["Wide golden-hour shot of the couple silhouetted together, walking away", "Love lives in little things.", "FOREVER"]] },
    { g: "romance", title: "A Love Letter to {t}", format: "Romance: poetic montage", cta: "Share this with someone you love.", hooks: ["A love letter to {t}.", "Falling in love with {t} all over again.", "If {t} were a love story..."], shots: [["A hand writes a love letter at a window, soft morning light, dust floating", "Dear {t}...", "DEAR {t}"], ["Slow-motion close-ups of beautiful details of {t}, shallow focus", "You make ordinary days feel special.", "DETAILS"], ["A warm blurred flashback of the first time, with film grain", "I remember the first time.", "FIRST TIME"], ["The writer smiles, folds the letter, presses it to their heart", "You’re always on my mind.", "ALWAYS"], ["The letter goes into an envelope with a flower, the camera pulls back", "With all my love.", "FOREVER YOURS"]] },
    { g: "story", title: "The Last Day of {t}", format: "Story: three-act drama", cta: "What would you do? Comment below.", hooks: ["Tomorrow everything about {t} ends.", "This is the last day of {t}.", "One choice about {t} changes everything."], shots: [["A quiet establishing shot of a character at the start of a normal day with {t}", "Today started like any other.", "ACT 1"], ["A phone call or letter arrives and the character’s expression changes", "Then the news came.", "THE NEWS"], ["Tense close-up, the character faces a difficult choice about {t}", "Everything was on the line.", "THE CHOICE"], ["The character makes a brave decision, a decisive action shown clearly", "So they made a decision.", "THE DECISION"], ["Quiet closing image, the character at peace in sunrise light", "And life went on, changed.", "RESOLUTION"]] },
    { g: "story", title: "The Stranger and {t}", format: "Story: four-beat twist", cta: "Did you see it coming?", hooks: ["A stranger left something behind about {t}.", "The strangest day in the life of {t}.", "What happened next with {t} will surprise you."], shots: [["Ordinary street scene, a character finds an unusual object linked to {t}", "It looked completely ordinary.", "INTRO"], ["The character carries it through the day, small happy moments develop", "They carried it everywhere.", "DEVELOPMENT"], ["A sudden unexpected turn: the object reveals a surprising meaning", "Then something unexpected happened.", "THE TURN"], ["The character understands, a smile slowly forms, music swells", "Now it all made sense.", "REVEAL"], ["The character passes it to another stranger, warm ending", "Pass it on.", "PASS IT ON"]] },
    { g: "emotional", title: "Thank You, {t}", format: "Emotional: gratitude", cta: "Share this with someone you are grateful for.", hooks: ["Thank you, {t}.", "I never said thank you to {t}.", "What {t} gave me, I’ll never forget."], shots: [["An old object or place connected to {t}, dust and soft sunlight, quiet", "I remember when it all began.", "LONG AGO"], ["The character looks through old photos, smiling with wet eyes", "You were there at every step.", "MEMORIES"], ["Quick warm flashbacks of small joyful moments, film grain", "Even on the hardest days.", "HARD DAYS"], ["The character stands in the present, lighter, looking at the sky", "I’m here because of you.", "TODAY"], ["Close-up of the character softly saying thanks, a tear and a smile", "Thank you.", "THANK YOU"]] },
    { g: "horror", title: "Don’t Touch {t}", format: "Horror: dread and jump scare", cta: "Would you open it? Comment below.", hooks: ["Never touch {t} at night.", "Something is wrong with {t}.", "It started with {t}..."], shots: [["A dark quiet house at night, one flickering light, an item linked to {t} on a table", "It was supposed to be harmless.", "NIGHT"], ["Slow push-in on the item, a faint shadow moves in the background", "Then I heard something.", "LISTEN"], ["The character slowly turns, breath visible, a door creaks open", "I wasn’t alone.", "CLOSER"], ["A shadowy figure appears for a split second behind the character", "Behind me.", "DON’T LOOK"], ["Silence, the light goes out, a pair of eyes glows in the dark", "It’s still here.", "IT’S HERE"]] },
    { g: "horror", title: "The Thing in the {t}", format: "Thriller: slow-burn reveal", cta: "Follow for part two.", hooks: ["There’s something hidden in {t}.", "Nobody warned me about {t}.", "Don’t go near {t} alone."], shots: [["Foggy empty location at dusk, a lone character approaches something related to {t}", "Nobody goes there anymore.", "DUSK"], ["Close-up of strange scratches on the surface of {t}", "Someone was here before me.", "SIGNS"], ["The character finds a hidden door, dim flashlight beam", "I had to know what was inside.", "DISCOVERY"], ["The flashlight reveals something unclear, the character freezes", "Then I saw it.", "THE REVEAL"], ["The character runs out, the door slams, the camera lingers on the dark doorway", "Part two, if I survive.", "TO BE CONTINUED"]] },
    { g: "mystery", title: "Who Took the {t}?", format: "Mystery: clue and reveal", cta: "Who do you think did it?", hooks: ["Who took the {t}?", "A mystery about {t}: can you solve it?", "Three clues about {t}. One culprit."], shots: [["A detective-style character notices something linked to {t} is missing, the empty spot in focus", "Something is missing.", "THE CASE"], ["Close-up of the first clue, a small detail on the floor", "Clue one: a tiny detail.", "CLUE 1"], ["Close-up of the second clue, a half-hidden note or footprint", "Clue two: someone was in a hurry.", "CLUE 2"], ["The detective connects the clues, realisation dawns", "Clue three changed everything.", "CLUE 3"], ["Wide reveal of a surprising, playful culprit", "It was them all along.", "CASE CLOSED"]] },
    { g: "mystery", title: "The Secret of {t}", format: "Mystery: curiosity gap", cta: "Follow for the next clue.", hooks: ["The secret of {t} is hidden in plain sight.", "What is really behind {t}?", "This detail about {t} changes everything."], shots: [["Extreme close-up of an old key or map with a symbol connected to {t}", "This has been hidden for years.", "THE SECRET"], ["The character follows a trail of subtle signs through a setting", "The signs were everywhere.", "THE TRAIL"], ["A locked box appears, tension builds, the character hesitates", "One step from the truth.", "ALMOST"], ["The box opens, soft light spills out, the character’s eyes widen", "And there it was.", "THE REVEAL"], ["Cut to black with a single hint of the next mystery", "But this is only the start.", "PART TWO"]] },
    { g: "scifi", title: "Year 2300: {t}", format: "Sci-fi: future world", cta: "Would you live there?", hooks: ["Welcome to the future of {t}.", "This is {t} in the year 2300.", "The future of {t} is closer than you think."], shots: [["A glowing futuristic skyline at dawn with floating transport, subtle symbols of {t}", "Welcome to the future.", "2300"], ["A character walks through a clean high-tech street, holograms flicker around", "Everything changed after {t}.", "THE CITY"], ["Close-up of a futuristic device or robot helping with {t}, smooth glow", "Machines do the hard part now.", "THE TECH"], ["A human moment: the character looks up at the sky, nostalgic", "But people still miss the old days.", "HUMAN"], ["Wide shot of the character stepping into a portal of light", "The future is waiting.", "STEP IN"]] },
    { g: "scifi", title: "The Legend of {t}", format: "Fantasy: hero’s quest", cta: "Follow for chapter two.", hooks: ["Long ago, the legend of {t} began.", "Every legend has a beginning: {t}.", "A young hero and the secret of {t}."], shots: [["Misty mountains at sunrise, a young hero holds a glowing item tied to {t}", "Long ago, a legend began.", "CHAPTER ONE"], ["The hero walks through an enchanted forest, glowing fireflies, ancient trees", "The path was never easy.", "THE QUEST"], ["The hero faces a giant stone guardian protecting the secret of {t}, epic scale", "But courage was needed.", "THE TRIAL"], ["The hero raises the glowing item, the guardian bows, golden light spreads", "And the guardian bowed.", "VICTORY"], ["The hero looks over a hidden kingdom glowing in the valley", "The legend lives on.", "THE LEGEND"]] },
    { g: "action", title: "Race Against Time: {t}", format: "Action: ticking clock", cta: "Follow for the next mission.", hooks: ["Sixty seconds left to save {t}.", "The clock is ticking on {t}.", "Mission: {t}. No second chances."], shots: [["Close-up of a digital countdown, a determined character grabs a bag linked to {t}", "The countdown has started.", "MISSION"], ["The character sprints through a crowded street, fast tracking shot", "No time to waste.", "RUN"], ["The character leaps over an obstacle, dust and sparks, dynamic angle", "Every second counts.", "OBSTACLE"], ["The character slides into the final room and hits the last switch just in time", "Almost there.", "LAST SECOND"], ["The countdown stops at one second, the character breathes out and grins", "Mission complete.", "DONE"]] },
    { g: "action", title: "Adventure: Chasing {t}", format: "Adventure: journey", cta: "Where should we go next?", hooks: ["An adventure that began with {t}.", "We went all the way to find {t}.", "Chasing {t} across the world."], shots: [["Wide view of a rugged landscape at sunrise, a character with a backpack heads out", "The journey begins.", "DAY 1"], ["The character crosses a river or climbs a rocky slope, tracking shot", "Nothing about it was easy.", "THE CLIMB"], ["Fog rolls in, the character pushes forward with determination", "Then the weather turned.", "THE STORM"], ["The clouds break and golden light reveals a breathtaking view linked to {t}", "And then we saw it.", "THE REVEAL"], ["The character sits at the edge enjoying the view with a small smile", "Worth every step.", "WORTH IT"]] },
    { g: "ad", title: "Introducing {t}", format: "Product ad: problem, solution, proof", cta: "Order now. Link in bio.", hooks: ["Introducing a new way to enjoy {t}.", "Meet {t}.", "Tired of the old way? Meet {t}."], shots: [["A frustrated person struggles with an everyday problem related to {t}", "Sound familiar?", "THE PROBLEM"], ["Product hero reveal with a smooth push-in, soft glow, clean background", "Meet {t}.", "INTRODUCING"], ["Close-ups of three key features in action, crisp macro details", "Simple. Reliable. Beautiful.", "FEATURES"], ["A happy customer enjoying the result in a real-life setting", "People love it.", "PROOF"], ["The product centered on a clean background with space for a logo", "Get yours today.", "GET YOURS"]] }
  );

  const GEN = {
    comedy: { light: "bright punchy colors, playful lighting", audio: "Quirky upbeat track with comic sound effects and a pause before the punchline", tag: "#comedy" },
    romance: { light: "soft warm golden light with gentle lens glow", audio: "Soft acoustic or piano melody, intimate", tag: "#lovestory" },
    story: { light: "naturalistic cinematic lighting", audio: "Subtle emotional score that builds toward the final beat", tag: "#storytime" },
    emotional: { light: "soft natural window light with gentle film grain", audio: "Slow piano or strings, minimal", tag: "#emotional" },
    horror: { light: "low-key lighting, deep shadows, cold blue tones", audio: "Low drone, creaks and one sudden stinger", tag: "#horror" },
    mystery: { light: "moody low-key lighting with pools of light", audio: "Suspenseful pulse and soft ticking", tag: "#mystery" },
    scifi: { light: "neon accents and cool volumetric light", audio: "Synth ambience with deep bass swells", tag: "#scifi" },
    action: { light: "high-contrast dramatic lighting, sparks and dust", audio: "Driving percussion and impact hits", tag: "#action" },
    ad: { light: "clean glossy studio lighting", audio: "Modern upbeat commercial track", tag: "#ad" },
    vlog: { light: "natural daylight, authentic look", audio: "Light upbeat travel music with ambient sounds", tag: "#vlog" },
    edu: { light: "clean bright natural lighting", audio: "Light lo-fi beat under the voiceover", tag: "#learnontiktok" },
    insp: { light: "warm golden-hour light", audio: "Uplifting piano and strings that swell at the end", tag: "#motivation" }
  };

  const REL = {
    comedy: ["vlog", "ad"],
    romance: ["emotional", "story"],
    story: ["emotional", "mystery"],
    emotional: ["story", "romance"],
    horror: ["mystery", "action"],
    mystery: ["horror", "story"],
    scifi: ["action", "mystery"],
    action: ["scifi", "vlog"],
    ad: ["vlog", "comedy"],
    vlog: ["ad", "story"],
    edu: ["insp", "comedy"],
    insp: ["emotional", "edu"]
  };

  const pickF = (n, g) => {
    const safeN = Math.max(1, parseInt(n, 10) || 1);
    const by = (k) => shuffle(F.filter((item) => item.g === k));
    let pool = [];
    if (g && g !== "auto" && g !== "custom") {
      pool = by(g);
      (REL[g] || []).forEach((k) => {
        pool = pool.concat(by(k));
      });
    } else {
      const lists = shuffle(Object.keys(GEN)).map(by);
      for (let r = 0; r < 4; r++) {
        lists.forEach((l) => {
          if (l[r]) pool.push(l[r]);
        });
      }
    }
    if (!pool.length) pool = shuffle(F);
    return Array.from({ length: safeN }, (_, i) => pool[i % pool.length]);
  };

  const STOP = new Set("the and for with that this from your you are was were have has had not but all can will just more about into over than then them they their what when who how why our out its his her she him one two use using get got make made like very also been being which while where would could should there these those some such only own other any each most many much may might must new now see way day".split(" "));

  const shortTitle = (t) => clean(t).split(/\s[|\-–—•·]\s/)[0].slice(0, 90);

  const topWords = (txt, k) => {
    const counts = {};
    const words = txt.toLowerCase().match(/[a-z][a-z’'-]{3,}/g) || [];
    for (const w of words) {
      if (!STOP.has(w)) counts[w] = (counts[w] || 0) + 1;
    }
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, k);
  };

  const googleUrl = (q) => `https://www.google.com/search?q=${encodeURIComponent(clean(q))}`;

  const parseHTML = (html, url) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const meta = (sel) => {
      const elNode = doc.querySelector(sel);
      return elNode ? clean(elNode.getAttribute("content")) : "";
    };
    const title = meta('meta[property="og:title"]') || clean(doc.title);
    const descMeta = meta('meta[property="og:description"]') || meta('meta[name="description"]');
    const kw = meta('meta[name="keywords"]');
    let img = meta('meta[property="og:image"]');
    const site = meta('meta[property="og:site_name"]');
    try {
      if (img) img = new URL(img, url).href;
    } catch {}
    const heads = [...doc.querySelectorAll("h1,h2")]
      .map((h) => clean(h.textContent))
      .filter((x) => x.length > 3 && x.length < 120)
      .slice(0, 6);
    const paras = [...doc.querySelectorAll("p")]
      .map((p) => clean(p.textContent))
      .filter((x) => x.length > 60)
      .slice(0, 3);
    const desc = descMeta || paras[0] || "";
    return {
      title,
      desc,
      kw: kw ? kw.split(",").map(clean).filter(Boolean).slice(0, 8) : [],
      img,
      site,
      heads,
      text: [title, desc, heads.join(" "), paras.join(" ")].join(" ")
    };
  };

  const getTxt = async (u) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);
    try {
      const res = await fetch(u, { signal: ctrl.signal });
      if (!res.ok) throw new Error("http");
      return await res.text();
    } finally {
      clearTimeout(timer);
    }
  };

  const readPage = async (url) => {
    const proxies = [
      "https://api.allorigins.win/raw?url=",
      "https://corsproxy.io/?"
    ];
    for (const px of proxies) {
      try {
        const html = await getTxt(px + encodeURIComponent(url));
        if (html && html.length > 200 && /<html|<head|<title/i.test(html)) {
          return parseHTML(html, url);
        }
      } catch {}
    }
    try {
      const txt = await getTxt("https://r.jina.ai/" + url);
      if (txt && txt.length > 100) {
        const m = txt.match(/^Title:\s*(.+)$/m);
        const body = clean(txt.split("Markdown Content:")[1] || txt);
        return {
          title: m ? clean(m[1]) : "",
          desc: body.slice(0, 260),
          kw: [],
          img: "",
          site: "",
          heads: [],
          text: body.slice(0, 3000)
        };
      }
    } catch {}
    return null;
  };

  const ytInfo = async (url) => {
    try {
      const raw = await getTxt("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent(url));
      const j = JSON.parse(raw);
      return { title: j.title, author: j.author_name, img: j.thumbnail_url };
    } catch {
      return null;
    }
  };

  const el = (tag, cls, txt) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (txt != null) node.textContent = txt;
    return node;
  };

  const line = (card, k, v) => {
    const p = el("p");
    p.appendChild(el("span", "rf-k", `${k} `));
    p.appendChild(document.createTextNode(v));
    card.appendChild(p);
    return p;
  };

  const copy = (text, btn) => {
    const orig = btn.textContent;
    const ok = () => {
      btn.textContent = "Copied ✓";
      setTimeout(() => { btn.textContent = orig; }, 1400);
    };
    const fb = () => {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); ok(); } catch {}
      ta.remove();
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(ok, fb);
    } else {
      fb();
    }
  };

  const showLink = (info) => {
    LINK = info;
    const T = shortTitle(info.title) || shortTitle(info.desc);
    const words = info.kw.length
      ? info.kw.map((x) => x.toLowerCase()).slice(0, 6)
      : topWords(info.text, 6);
    const K = words[0] || T;
    const box = $("rf-an");
    if (!box) return;
    box.textContent = "";
    const panel = el("div", "rf-panel");

    if (info.img && /^https:/.test(info.img)) {
      const im = document.createElement("img");
      im.src = info.img;
      im.alt = "Link thumbnail";
      im.style.cssText = "max-width:200px;border-radius:10px;margin-bottom:8px;display:block";
      panel.appendChild(im);
    }

    panel.appendChild(el("div", "rf-k", "What I found"));
    [
      ["Source", info.domain],
      ["Title", info.title],
      ["Channel", info.author],
      ["Description", (info.desc || "").slice(0, 300)],
      ["Main topics", words.join(", ")],
      ["Headings", info.heads.slice(0, 4).join(" · ")]
    ].forEach(([labelText, valTxt]) => {
      if (valTxt) line(panel, labelText, valTxt);
    });

    panel.appendChild(el("div", "rf-k", "Idea angles around it (click one to use it as your subject)"));
    const chips = el("div", "rf-chips");
    [
      `A quick recap of ${T}`,
      `3 takeaways from ${T}`,
      `Myths about ${K}`,
      `Behind the scenes of ${K}`,
      `A funny parody take on ${K}`,
      `A beginner’s guide to ${K}`,
      `What nobody tells you about ${K}`,
      `The hidden story behind ${K}`,
      `A mini documentary about ${K}`,
      `Before and after: ${K}`
    ].forEach((angle) => {
      const b = el("button", "rf-chip", angle);
      b.type = "button";
      b.onclick = () => { if ($("rf-topic")) $("rf-topic").value = angle; };
      chips.appendChild(b);
    });
    panel.appendChild(chips);
    panel.appendChild(el("p", null, "Make original content inspired by this link. Don’t copy another creator’s video, music or characters."));

    const genBtn = el("button", "rf-btn", "Generate ideas now");
    genBtn.type = "button";
    genBtn.onclick = () => $("rf-go")?.click();
    panel.appendChild(genBtn);
    box.appendChild(panel);

    if ($("rf-topic")) $("rf-topic").value = T;
    if ($("rf-subj") && !$("rf-subj").value && info.desc) $("rf-subj").value = info.desc.slice(0, 200);
    if ($("rf-extra") && !$("rf-extra").value) {
      $("rf-extra").value = `Inspired by ${T}${info.domain ? ` (${info.domain})` : ""}. Make an original take, not a copy.`;
    }
  };

  const analyze = async (raw) => {
    const msg = $("rf-an-msg");
    let u = raw.trim();
    if (!u) {
      if (msg) msg.textContent = "Paste a link first.";
      return;
    }
    if (!/^https?:\/\//i.test(u)) u = "https://" + u;
    let url;
    try {
      url = new URL(u);
    } catch {
      if (msg) msg.textContent = "That doesn’t look like a valid link.";
      return;
    }
    show("rf-pastebox", false);
    if (msg) msg.textContent = "Reading the link…";
    if ($("rf-an-go")) $("rf-an-go").disabled = true;

    const info = {
      url: url.href,
      domain: url.hostname.replace(/^www\./, ""),
      title: "",
      desc: "",
      author: "",
      img: "",
      kw: [],
      heads: [],
      text: ""
    };

    try {
      const yt = /(^|\.)(youtube\.com|youtu\.be)$/.test(url.hostname)
        ? await ytInfo(url.href)
        : null;
      if (yt) {
        info.title = yt.title;
        info.author = yt.author;
        info.img = yt.img;
      }
      const pg = await readPage(url.href);
      if (pg) {
        info.title = info.title || pg.title;
        info.desc = pg.desc;
        info.kw = pg.kw;
        info.heads = pg.heads;
        info.img = info.img || pg.img;
        info.text = pg.text;
      }
    } catch {}

    if ($("rf-an-go")) $("rf-an-go").disabled = false;
    if (!info.title && !info.desc) {
      if (msg) msg.textContent = "I couldn’t read that page automatically. Many sites block this.";
      show("rf-pastebox", true);
      return;
    }
    info.text = info.text || [info.title, info.author, info.desc].join(" ");
    if (msg) msg.textContent = "";
    showLink(info);
  };

  on("rf-an-go", "click", () => analyze(val("rf-url")));
  on("rf-paste-go", "click", () => {
    const raw = val("rf-paste").trim();
    const t = clean(raw);
    if (t.length < 10) {
      if ($("rf-an-msg")) $("rf-an-msg").textContent = "Paste a little more text first.";
      return;
    }
    if ($("rf-an-msg")) $("rf-an-msg").textContent = "";
    showLink({
      url: "",
      domain: "",
      title: clean(raw.split(/\n+/)[0]).slice(0, 120),
      desc: t.slice(0, 260),
      author: "",
      img: "",
      kw: [],
      heads: [],
      text: t
    });
  });

  const LENS = [
    "35mm lens",
    "50mm lens, shallow depth of field",
    "24mm wide-angle lens",
    "85mm portrait lens, creamy bokeh",
    "macro lens, extreme detail",
    "anamorphic lens, subtle flares"
  ];
  const SETS = {
    any: "",
    urban: "in a busy modern city street with natural pedestrians in the background",
    home: "inside a lived-in modern home with natural everyday clutter",
    nature: "outdoors in a natural landscape with real wind and weather",
    office: "in a real working office with daylight from large windows",
    market: "in a crowded local street market with real textures and no readable signs"
  };
  const CHARS = [
    "a 28-year-old woman with shoulder-length black hair, olive jacket, white sneakers",
    "a 35-year-old man with short beard, navy sweater, silver watch",
    "a 22-year-old student with curly hair, yellow hoodie, small backpack",
    "a 45-year-old woman with glasses, grey blazer, warm smile",
    "a 30-year-old man with short dark hair, plain white t-shirt, denim jacket",
    "a 26-year-old woman with a green headscarf, beige coat, tote bag"
  ];
  const REAL = {
    ultra: "photoreal footage, natural skin texture with pores, realistic hands with five fingers, accurate physics and gravity, natural motion blur, subtle handheld camera shake, filmic 24fps, true-to-life colors",
    std: "realistic details, natural motion, consistent anatomy"
  };
  const plan = (L) => {
    const w = [0.1, 0.233, 0.267, 0.267, 0.133];
    const d = w.map((x) => Math.max(1, Math.round(x * L)));
    const sum = d.reduce((a, b) => a + b, 0);
    d[2] += L - sum;
    return d;
  };
  const times = (d) => {
    let a = 0;
    return d.map((x) => {
      const r = `${a}–${a + x}s`;
      a += x;
      return r;
    });
  };
  const AMB = {
    any: "natural ambient room tone",
    urban: "distant traffic and a murmuring crowd",
    home: "quiet room tone and a soft clock tick",
    nature: "wind through leaves and distant birds",
    office: "soft keyboard clicks and a low air-conditioner hum",
    market: "lively crowd chatter and vendor calls"
  };
  const ACC = [
    "a quick whoosh and a sharp impact",
    "soft footsteps and natural cloth movement",
    "a subtle rising tension tone",
    "a satisfying click or soft impact",
    "a gentle warm swell"
  ];
  const TIPS = [
    "Scroll-stopper: put the most surprising visual in the very first second, before any explanation.",
    "Keep one clear action per shot. Veo handles a single simple action far better than a busy scene.",
    "Add a small human reaction here. Faces and hands sell realism.",
    "This is the payoff. Show the result clearly and hold on it for a beat.",
    "End on a calm hold so the call to action is readable and the reel loops smoothly."
  ];
  const UPG = [
    "Swap the character for your real brand mascot or a product shot.",
    "Make a night-time version of the same reel for a moodier look.",
    "Re-generate shot 1 as a macro close-up for a stronger hook.",
    "Add your logo in the last 2 seconds in your editor.",
    "Post a part two that answers the top comment.",
    "Turn the comparison beat into a split-screen for clearer contrast.",
    "Record your own voiceover and sync it to the on-screen text.",
    "Generate 2 variations of the hook and post the better one."
  ];
  const G = {
    grow: { label: "Grow followers", cta: "Follow for more {t} ideas every day.", feel: "Curious and eager to see more from you", metric: "New follows and profile visits", tips: ["Open with a promise of a clear payoff so people stay to the end.", "Make the last line a reason to follow, not just a goodbye.", "Post a related reel within 48 hours to catch new viewers."] },
    edu: { label: "Teach something", cta: "Save this so you remember it.", feel: "Smarter and confident they can do it", metric: "Saves and shares", tips: ["Teach one idea only. Cut anything that does not support it.", "Show the result on screen, not only in words.", "Put the key point in the on-screen text so it can be screenshotted."] },
    sell: { label: "Sell a product or service", cta: "Tap the link in bio to get started.", feel: "That this solves their exact problem", metric: "Link clicks and purchases", tips: ["Show the problem first, then your product as the answer.", "Include one real proof point such as a number or result.", "Make the call to action specific and easy to follow."] },
    leads: { label: "Get leads or enquiries", cta: "Message us “INFO” to learn more.", feel: "Understood, and ready to ask a question", metric: "Direct messages and enquiries", tips: ["Name the audience’s exact problem in the first 3 seconds.", "Offer one clear next step, such as DM a keyword.", "Reply to every enquiry within a few hours."] },
    brand: { label: "Build brand trust", cta: "Follow to see how we really work.", feel: "That you are credible and human", metric: "Watch time and follows", tips: ["Show real people and real work, not stock-style visuals.", "Be honest about a challenge or a lesson learned.", "Keep a consistent look so viewers recognise you."] },
    fun: { label: "Entertain and go viral", cta: "Share this with someone who needs it.", feel: "Surprised, amused and wanting to share", metric: "Shares and rewatches", tips: ["Make the first second visually surprising.", "Build to one clear twist or payoff.", "Make the ending loop back to the start for rewatches."] },
    ins: { label: "Inspire or motivate", cta: "Tag someone who needs to see this.", feel: "Hopeful and ready to act", metric: "Shares and comments", tips: ["Use a real, relatable struggle before the win.", "Keep the music emotional but not overpowering.", "End with one simple action they can take today."] },
    web: { label: "Drive traffic to a website", cta: "Visit the link in bio for the full guide.", feel: "Curious enough to want the full story", metric: "Link clicks", tips: ["Tease the answer but keep the full detail on your site.", "Say exactly what they will find at the link.", "Repeat the call to action in the caption."] }
  };
  const NOTES = [
    "Warm golden color grade and soft sunlight",
    "Use a Bangladeshi village or town setting",
    "Fast energetic pacing with quick cuts",
    "Calm, slow and cinematic mood",
    "Include a small funny moment in the middle",
    "Keep colors in blue and white to match our brand",
    "Show hands and close-ups more than faces",
    "Rainy evening atmosphere with soft reflections",
    "Bright, clean, minimalist background",
    "Make it feel like a documentary clip",
    "Night-time city lights with neon accents",
    "Include a friendly mascot-style character",
    "Real-life, handheld smartphone look",
    "Focus on tiny satisfying details"
  ];
  const HOOKS = {
    q: ["Why does nobody talk about {t}?", "What if everything you know about {t} is wrong?", "Ready to finally understand {t}?"],
    bold: ["{t} is not what you think.", "This changes how you see {t}.", "Stop. Read this before you touch {t}."],
    story: ["It started with one small mistake in {t}.", "A year ago I knew nothing about {t}.", "Here’s the moment {t} finally made sense."],
    challenge: ["Try this {t} challenge right now.", "I bet you can’t do this with {t}.", "Can you spot the mistake in this {t} scene?"],
    secret: ["The {t} secret nobody shares.", "What insiders know about {t}.", "The part of {t} they never teach."],
    pain: ["Struggling with {t}? Watch this.", "If {t} feels hard, you’re not alone.", "Tired of getting {t} wrong? Fix it now."]
  };
  const CAMSET = {
    close: ["slow push-in", "macro close-up", "handheld close tracking shot"],
    wide: ["slow wide establishing shot", "smooth 180° orbit", "slow-motion pull-back"],
    vlog: ["handheld selfie-style shot", "handheld tracking shot", "over-the-shoulder handheld shot"],
    drone: ["aerial drone shot rising", "high aerial orbit", "low drone fly-forward"],
    macro: ["macro close-up", "extreme close-up with rack focus", "slow macro push-in"]
  };
  const PLATTAGS = {
    "Instagram Reels": ["#instagramreels", "#explore"],
    "TikTok": ["#tiktok", "#fyp"],
    "YouTube Shorts": ["#shorts", "#youtubeshorts"],
    "Facebook Reels": ["#facebookreels", "#reelsfb"]
  };
  const TIMEP = {
    golden: "golden hour with warm low sun",
    noon: "bright midday sun with crisp shadows",
    dusk: "blue hour dusk with cool tones",
    night: "night-time lit by practical lights",
    overcast: "soft overcast daylight"
  };
  const PACEP = {
    fast: "fast energetic motion",
    slow: "calm, slow, deliberate motion"
  };

  const np = (x) =>
    x
      .replace(/\b([Tt]he) (?:main )?character(’s)?/g, (_, a, b) => `${a} main subject${b || ""}`)
      .replace(/\b([Aa]) character\b/g, (_, a) => `${a} single subject`)
      .replace(/\b[Aa]n? (?:person|man|woman)\b/g, (m) => (m.charAt(0) === "A" ? "An object" : "an object"))
      .replace(/\bpeople\b/g, "objects");

  const ROLES = { char: "Main character", avatar: "Avatar / presenter", support: "Supporting character", place: "Background / location", prod: "Product / object", style: "Style or mood reference" };
  const roleRule = (k, role) => ({
    char: `Reference image ${k} is the main character: keep the face, hairstyle, clothing and proportions exactly identical in every frame.`,
    avatar: `Reference image ${k} is the on-screen avatar presenter: keep their look exactly identical and let them speak or gesture toward the camera.`,
    support: `Reference image ${k} is a supporting character: keep their look exactly identical whenever they appear.`,
    place: `Reference image ${k} is the location: keep the environment, layout, architecture and colors identical and place the action inside it.`,
    prod: `Reference image ${k} is the product: keep its shape, color, material and any markings exactly identical in every frame.`,
    style: `Match the color grading, lighting and mood of reference image ${k}.`
  }[role] || "");
  const imgLine = (im, k, skipDesc) => roleRule(k, im.role) + (skipDesc ? "" : im.desc ? ` Reference image ${k} shows: ${im.desc}.` : (im.look ? ` Reference image ${k} has ${im.look}.` : ""));
  const hasRole = (acc, roles) => (acc.imgs || []).findIndex((x) => roles.includes(x.role)) + 1;
  const DEFROLES = ["char", "place", "prod", "support", "style", "avatar"];

  const COLORS = [["black", 20, 20, 20], ["charcoal grey", 70, 70, 70], ["grey", 130, 130, 130], ["silver", 190, 190, 190], ["white", 240, 240, 240], ["cream", 240, 230, 200], ["beige", 210, 190, 160], ["brown", 110, 70, 40], ["tan", 190, 150, 100], ["red", 200, 30, 40], ["burgundy", 120, 25, 45], ["pink", 240, 150, 180], ["orange", 240, 130, 30], ["gold", 220, 180, 40], ["yellow", 245, 220, 60], ["olive green", 110, 120, 40], ["green", 40, 150, 70], ["teal", 30, 140, 140], ["sky blue", 110, 180, 230], ["blue", 40, 90, 200], ["navy blue", 25, 40, 100], ["purple", 120, 60, 170], ["lavender", 190, 160, 220]];
  const nameColor = (r, g, b) => { let best = COLORS[0], bd = 1e9; for (const c of COLORS) { const d = (r - c[1]) ** 2 + (g - c[2]) ** 2 + (b - c[3]) ** 2; if (d < bd) { bd = d; best = c; } } return best[0]; };
  const analyzeLocal = (img) => {
    try {
      const c = document.createElement("canvas");
      c.width = 24; c.height = 24;
      const x = c.getContext("2d");
      x.drawImage(img, 0, 0, 24, 24);
      const d = x.getImageData(0, 0, 24, 24).data, cnt = {};
      let lum = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 40) continue;
        const nm = nameColor(d[i], d[i + 1], d[i + 2]);
        cnt[nm] = (cnt[nm] || 0) + 1;
        lum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        n++;
      }
      const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]).slice(0, 3);
      const L = n ? lum / n : 128;
      const shape = img.width > img.height * 1.15 ? "landscape" : img.height > img.width * 1.15 ? "portrait" : "square";
      return `dominant colors ${top.join(", ")}; ${L > 170 ? "bright" : L < 85 ? "dark" : "balanced"} lighting; ${shape} framing`;
    } catch { return ""; }
  };
  const loadImg = (url) => new Promise((res) => {
    const im = new Image();
    const to = setTimeout(() => res(null), 3000);
    im.onload = () => { clearTimeout(to); res(im); };
    im.onerror = () => { clearTimeout(to); res({ err: true }); };
    im.src = url;
  });
  const prepare = async (url, size) => {
    const mime = (url.match(/^data:([^;]+);/) || [])[1] || "image/jpeg";
    const out = { url, mime, data: url.split(",")[1], look: "" };
    const im = await loadImg(url);
    if (!im) return out;
    if (im.err) return { ...out, err: true };
    out.look = analyzeLocal(im);
    if (size >= 800 * 1024 || Math.max(im.width, im.height) > 1600 || /heic|heif/i.test(mime)) {
      try {
        const k = Math.min(1, 1024 / Math.max(im.width, im.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(im.width * k));
        c.height = Math.max(1, Math.round(im.height * k));
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        const u = c.toDataURL("image/jpeg", 0.85);
        return { ...out, url: u, mime: "image/jpeg", data: u.split(",")[1] };
      } catch { return out; }
    }
    return out;
  };
  const PERSON = ["char", "avatar", "support"];
  const askFor = (im) => PERSON.includes(im.role)
    ? "You are analyzing a reference image for a video creator. Write a CHARACTER DESCRIPTION that a text-to-video model can reuse in every shot. Cover: apparent age range and gender presentation; build; skin tone; face shape and notable features; hair (color, length, style); eyes and eyebrows if visible; facial hair; expression; clothing item by item with colors and materials; accessories; pose; overall style. End with one identity line of at most 30 words that can be pasted into every prompt. Do not name or identify real people, and do not guess nationality or anything that is not visible. Plain text, no preamble, no bullet symbols, at most 120 words."
    : `Describe this image for a text-to-video prompt in 2 to 3 plain sentences. It will be used as: ${ROLES[im.role]}. For a product give shape, color, material and markings; for a place give layout, architecture, colors, lighting and time of day; for a style reference give color grading, lighting and mood. Do not name real people. No preamble.`;

  const isAiEnabled = () => val("rf-mode", "tpl") === "ai";
  const autoOk = () => {
    if (!isAiEnabled() || !checked("rf-autoai")) return false;
    const c = readAiCfg(false);
    return Boolean(c.key);
  };

  const describeImg = async (im) => {
    const cfg = { ...readAiCfg(false), research: false };
    if (!isAiEnabled() || !cfg.key) {
      im.note = "AI help is optional and currently hidden/off. Select “Use AI with my own API key” above, type a description, or use “Copy request for Gemini or ChatGPT”.";
      renderImgs();
      return;
    }
    im.busy = true;
    im.note = "Analyzing the image…";
    renderImgs();
    try {
      const sysd = "You write precise visual descriptions of images for video creators.";
      const txt = cfg.prov === "gemini" ? await callGemini(cfg, sysd, askFor(im), [im]) : await callOAI(cfg, sysd, askFor(im), [im]);
      im.desc = clean(txt).slice(0, PERSON.includes(im.role) ? 800 : 500);
      im.note = "Description written from the image. You can edit it.";
      if (PERSON.includes(im.role) && $("rf-chtxt") && !$("rf-chtxt").value.trim()) {
        $("rf-chtxt").value = im.desc.slice(0, 300);
        if ($("rf-chmode")) $("rf-chmode").value = "custom";
      }
    } catch (e) {
      im.note = `Couldn’t analyze the image: ${e?.message || "unknown error"}. You can type a description instead.`;
    }
    im.busy = false;
    renderImgs();
  };

  const renderImgs = () => {
    const box = $("rf-imglist");
    if (!box) return;
    box.textContent = "";
    IMGS.forEach((im, idx) => {
      const row = el("div", "rf-shot");
      const th = document.createElement("img");
      th.src = im.url;
      th.alt = `Reference image ${idx + 1}`;
      th.style.cssText = "max-width:120px;max-height:120px;border-radius:8px;display:block;margin-bottom:8px";
      row.appendChild(th);
      row.appendChild(el("b", null, `Image ${idx + 1}: what is it for?`));
      const sel = document.createElement("select");
      sel.style.marginTop = "6px";
      Object.keys(ROLES).forEach((k) => { const o = document.createElement("option"); o.value = k; o.textContent = ROLES[k]; sel.appendChild(o); });
      sel.value = im.role;
      sel.onchange = () => { im.role = sel.value; renderImgs(); };
      row.appendChild(sel);
      if (im.look) { const lk = el("div", null, `Quick scan: ${im.look}`); lk.style.cssText = "font-size:13px;color:var(--mute);margin-top:6px"; row.appendChild(lk); }
      const lb = el("div", "rf-k", PERSON.includes(im.role) ? "Character description (written from the image)" : "Image description");
      lb.style.marginTop = "8px";
      row.appendChild(lb);
      const ta = document.createElement("textarea");
      ta.rows = PERSON.includes(im.role) ? 4 : 2;
      ta.placeholder = "Type a description, or switch mode to AI to analyze";
      ta.value = im.desc;
      ta.style.marginTop = "6px";
      ta.oninput = () => { im.desc = ta.value; };
      row.appendChild(ta);

      if (isAiEnabled()) {
        const d = el("button", "rf-btn", im.busy ? "Analyzing…" : "✨ Analyze with AI");
        d.type = "button"; d.disabled = Boolean(im.busy); d.style.marginTop = "6px";
        d.onclick = () => describeImg(im);
        row.appendChild(d);
      }

      const cq = el("button", "rf-btn", "Copy request for Gemini or ChatGPT");
      cq.type = "button"; cq.style.cssText = "margin:6px 0 0 6px";
      cq.onclick = () => copy(`${askFor(im)}\n\n(Attach the image before sending.)`, cq);
      const r = el("button", "rf-btn", "Remove");
      r.type = "button"; r.style.cssText = "margin:6px 0 0 6px";
      r.onclick = () => { IMGS = IMGS.filter((x) => x !== im); renderImgs(); };
      row.appendChild(cq); row.appendChild(r);
      if (im.note) { const nt = el("div", "rf-err", im.note); nt.style.fontSize = "13px"; row.appendChild(nt); }
      box.appendChild(row);
    });
  };

  const readFile = (file) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(""); r.readAsDataURL(file); });
  const okType = (f) => /^image\/(jpeg|png|webp|gif|bmp|heic|heif)$/i.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name);
  on("rf-img", "change", async () => {
    const msg = $("rf-imgmsg");
    if (msg) msg.textContent = "";
    try {
      const files = [...($("rf-img")?.files || [])];
      try { if ($("rf-img")) $("rf-img").value = ""; } catch {}
      const added = [];
      for (const file of files) {
        if (IMGS.length >= 6) { if (msg) msg.textContent = "You can add up to 6 images."; break; }
        if (!okType(file)) { if (msg) msg.textContent = `${file.name} isn’t a supported image. Please use JPG, PNG or WebP.`; continue; }
        if (file.size > 30 * 1024 * 1024) { if (msg) msg.textContent = `${file.name} is over 30 MB. Please choose a smaller photo.`; continue; }
        const url = await readFile(file);
        if (!url) { if (msg) msg.textContent = `Couldn’t read ${file.name}. Please try again.`; continue; }
        const p = await prepare(url, file.size);
        if (p.err) { if (msg) msg.textContent = `${file.name} can’t be opened by your browser (iPhone HEIC photos often can’t). Please save it as JPG or PNG and try again.`; continue; }
        const im = { name: file.name, url: p.url, mime: p.mime, data: p.data, look: p.look, role: DEFROLES[IMGS.length] || "style", desc: "", note: "", busy: false };
        IMGS.push(im);
        added.push(im);
      }
      renderImgs();
      for (const im of added) {
        if (autoOk()) await describeImg(im);
        else im.note = "Describe this image in your own words, or choose “Use AI with my own API key” above.";
      }
      renderImgs();
    } catch (e) {
      if (msg) msg.textContent = `Upload problem: ${e?.message || e}. Please try a different image.`;
    }
  });

  on("rf-rn", "click", () => {
    if ($("rf-extra")) $("rf-extra").value = shuffle(NOTES).slice(0, 2).join(". ");
  });
  on("rf-len", "change", () => {
    show("rf-cwrap", val("rf-len") === "c", "");
  });

  const getAcc = () => ({
    subj: val("rf-subj").trim(),
    chmode: val("rf-chmode", "auto"),
    chtxt: val("rf-chtxt").trim(),
    loc: val("rf-loc").trim(),
    time: val("rf-time"),
    pal: val("rf-pal").trim(),
    avoid: val("rf-avoid").trim(),
    pace: val("rf-pace"),
    ratio: val("rf-ratio", "9:16"),
    hookst: val("rf-hookst"),
    cam: val("rf-cam"),
    brand: val("rf-brand").trim(),
    img: IMGS.length > 0,
    imgs: IMGS.map((x) => ({ role: x.role, desc: x.desc.trim(), look: x.look || "" }))
  });

  const optT = (id) => {
    const e = $(id);
    return e && e.value && e.options ? e.options[e.selectedIndex].text : "";
  };

  const vals = (t, L) => ({
    t,
    tone: val("rf-tone", "auto"),
    style: val("rf-style", "Photorealistic"),
    plat: val("rf-plat", "Instagram Reels"),
    extra: val("rf-extra").trim(),
    real: val("rf-real", "ultra"),
    setting: val("rf-set", "any"),
    tool: val("rf-tool", "flow"),
    voice: val("rf-voice", "vo"),
    L,
    aud: val("rf-aud").trim(),
    goal: val("rf-goal", "auto"),
    motive: val("rf-motive").trim(),
    acc: getAcc()
  });

  const shotText = (x) => `SHOT ${x.time}\nPROMPT: ${x.ai_prompt}\nVOICEOVER: ${x.voiceover}`;

  const readAiCfg = (persist = false) => {
    const p = val("rf-prov", "gemini");
    const cfg = {
      site: false,
      prov: p,
      key: val("rf-key").trim(),
      proxy: "",
      model: val("rf-model").trim(),
      base: val("rf-base").trim(),
      research: checked("rf-research")
    };
    if (!cfg.model && cfg.prov === "gemini") cfg.model = "gemini-3.8-flash";
    if (cfg.prov !== "gemini" && !cfg.base) cfg.base = "https://api.openai.com/v1";
    if (persist) {
      try {
        if (checked("rf-remember") && cfg.key) {
          localStorage.setItem("rf_ai", JSON.stringify({
            prov: p,
            key: cfg.key,
            model: val("rf-model").trim(),
            base: val("rf-base").trim()
          }));
        }
      } catch {}
    }
    return cfg;
  };

  /* Ensure #rf-mode exists with the exact options and stays in default 'tpl' mode so AI panels stay hidden */
  const initModeSelect = () => {
    const desiredOptions = [
      { value: "tpl", text: "Built-in templates + Google.com help (Default)", selected: true },
      { value: "ai", text: "Use AI with my own API key (Optional)", selected: false },
      { value: "paste", text: "Copy-paste prompt for Gemini / ChatGPT", selected: false }
    ];

    let sel = $("rf-mode");
    if (!sel) {
      sel = document.createElement("select");
      sel.id = "rf-mode";
      const wrap = el("div", "rf-field");
      const lbl = el("label", null, "Idea generation mode");
      lbl.htmlFor = "rf-mode";
      wrap.appendChild(lbl);
      wrap.appendChild(sel);

      const anchor = $("rf-aiwrap") || $("rf-sitenote") || $("rf-go");
      if (anchor && anchor.parentNode) {
        anchor.parentNode.insertBefore(wrap, anchor);
      }
    }

    sel.textContent = "";
    desiredOptions.forEach((opt) => {
      const o = document.createElement("option");
      o.value = opt.value;
      o.textContent = opt.text;
      if (opt.selected) o.selected = true;
      sel.appendChild(o);
    });
    sel.value = "tpl";
  };

  const syncAI = () => {
    const mode = val("rf-mode", "tpl");
    const ai = mode === "ai";
    const paste = mode === "paste";
    const g = val("rf-prov", "gemini") === "gemini";

    // Keep AI and copy-paste sections hidden unless explicitly chosen by the user
    show("rf-bridge", paste, "block");
    show("rf-sitenote", false);
    show("rf-aiwrap", ai, "block");
    show("rf-basewrap", ai && !g, "block");
    show("rf-reswrap", ai && g, "block");
    renderImgs();
  };

  initModeSelect();
  on("rf-mode", "change", syncAI);
  on("rf-prov", "change", syncAI);
  on("rf-own", "change", syncAI);
  on("rf-forget", "click", () => {
    try { localStorage.removeItem("rf_ai"); } catch {}
    if ($("rf-key")) $("rf-key").value = "";
    if ($("rf-remember")) $("rf-remember").checked = false;
  });

  // Restore saved API key fields silently without opening the AI box
  try {
    const sv = JSON.parse(localStorage.getItem("rf_ai") || "null");
    if (sv?.key) {
      if ($("rf-prov")) $("rf-prov").value = sv.prov || "gemini";
      if ($("rf-key")) $("rf-key").value = sv.key;
      if ($("rf-model")) $("rf-model").value = sv.model || "";
      if ($("rf-base")) $("rf-base").value = sv.base || "";
      if ($("rf-remember")) $("rf-remember").checked = true;
    }
  } catch {}
  syncAI();

  const post = async (url, headers, body) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 90000);
    try {
      const r = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: ctrl.signal
      });
      const tx = await r.text();
      let j = null;
      try { j = JSON.parse(tx); } catch {}
      if (!r.ok) {
        const em = j?.error?.message || j?.error || tx.slice(0, 160) || `HTTP ${r.status}`;
        throw Object.assign(new Error(typeof em === "string" ? em : JSON.stringify(em)), { status: r.status });
      }
      return j;
    } catch (e) {
      if (e.name === "AbortError") throw new Error("The AI took too long to answer.");
      throw e;
    } finally {
      clearTimeout(timer);
    }
  };

  const callGemini = async (cfg, sys, spec, images = []) => {
    const mk = (model, tools) => {
      const b = {
        systemInstruction: { parts: [{ text: sys }] },
        contents: [{ role: "user", parts: [{ text: spec }, ...images.map((m) => ({ inline_data: { mime_type: m.mime, data: m.data } }))] }],
        generationConfig: { temperature: 1 }
      };
      if (tools) b.tools = [{ google_search: {} }];
      return post(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        { "Content-Type": "application/json", "x-goog-api-key": cfg.key },
        b
      );
    };

    let j;
    try {
      j = await mk(cfg.model, cfg.research);
    } catch (e) {
      const st = e.status;
      if (cfg.research && st >= 400 && st < 500 && ![401, 403, 404, 429].includes(st)) {
        j = await mk(cfg.model, false);
      } else if (st === 404 && cfg.model !== "gemini-flash-latest") {
        j = await mk("gemini-flash-latest", cfg.research);
      } else {
        throw e;
      }
    }

    const c = j?.candidates?.[0];
    const parts = c?.content?.parts || [];
    const text = parts.map((q) => q.text || "").join("");
    const gm = c?.groundingMetadata;
    if (gm) {
      RES = {
        sources: (gm.groundingChunks || []).map((k) => k.web).filter(Boolean).slice(0, 8),
        entry: gm.searchEntryPoint?.renderedContent || ""
      };
    }
    if (!text) throw new Error("The AI returned an empty reply.");
    return text;
  };

  const callOAI = async (cfg, sys, spec, images = []) => {
    if (!cfg.model) throw new Error("Enter a model name for your provider.");
    const j = await post(
      `${cfg.base.replace(/\/+$/, "")}/chat/completions`,
      { "Content-Type": "application/json", Authorization: `Bearer ${cfg.key}` },
      { model: cfg.model, messages: [{ role: "system", content: sys }, { role: "user", content: images.length ? [{ type: "text", text: spec }, ...images.map((m) => ({ type: "image_url", image_url: { url: `data:${m.mime};base64,${m.data}` } }))] : spec }] }
    );
    const content = j?.choices?.[0]?.message?.content;
    if (!content) throw new Error("The AI returned an empty reply.");
    return content;
  };

  const SYS = "You are an award-winning short-form video director and an expert AI video prompt engineer. You write original video ideas and ready-to-paste text-to-video prompts. Follow the user’s chosen genre and brief exactly. Never default to motivational or inspirational content unless that is the chosen genre. Every idea needs a real concept with a hook, escalation and payoff that fits the genre: comedy uses setup, escalation and punchline; romance uses a meet-cute and an emotional beat; horror builds dread and uses a single scare; mystery uses clues and a reveal; ads use problem, solution and proof; documentaries use curiosity and discovery. Do not copy existing videos, songs, characters or brands, and do not invent statistics. Return ONLY valid JSON with no markdown fences and no commentary.";

  const buildSpec = (v, brief, n, gl, useResearch) => {
    const D = plan(v.L);
    const a = v.acc;
    const o = [];
    const add = (k, x) => { if (x) o.push(`${k}: ${x}`); };

    o.push(`Create ${n} distinct, original video ideas.`);
    add("Subject", v.t);
    add("The user’s own brief (follow it closely)", brief);
    add("Genre", /^Custom/.test(gl) ? "decide from the brief" : gl);
    add("Tone", v.tone === "auto" ? "match the genre" : optT("rf-tone"));
    add("Visual style", v.style);
    add("Platform", v.plat);
    add("Total length", `${v.L} seconds, exactly 5 shots with these lengths in seconds: ${D.join(", ")}. Each shot is generated as its own clip of at most 8 seconds`);
    add("Aspect ratio", a.ratio);
    add("Target audience", v.aud);
    add("Goal", v.goal !== "auto" && G[v.goal] ? G[v.goal].label : "");
    add("Motive", v.motive);
    add("Brand or channel", a.brand);
    add("Key subject or product details", a.subj);
    add("Main character", a.chmode === "none" ? "no people, objects and scenery only" : (a.chmode === "custom" ? a.chtxt : "invent one and keep them identical in every shot"));
    add("Location or culture", a.loc);
    add("Time of day", optT("rf-time"));
    add("Color palette", a.pal);
    add("Pacing", optT("rf-pace"));
    add("Camera style", optT("rf-cam"));
    add("Hook style", optT("rf-hookst"));
    add("Setting", SETS[v.setting] || "");
    add("Realism", v.real === "ultra" ? "ultra-real, photoreal" : "standard");
    add("Must avoid", a.avoid);
    add("Extra notes", v.extra);

    if (a.imgs?.length) {
      a.imgs.forEach((im, k) => add(`Reference image ${k + 1}`, `${ROLES[im.role]}${im.desc ? `. The user describes it as: ${im.desc}` : ". No description was given, so look at it and write one"}`));
      o.push(v.paste ? "The user will attach these reference images in this chat in the order above." : "The reference images are attached to this message in the order above.");
      o.push("For every reference image, write a precise visual description (people: apparent age, hair, face, skin tone, clothing; products: shape, color, material, markings; places: layout, colors, light) without naming real people. Reuse that description in every ai_prompt where the image appears, and also tell the video model to keep it identical to the attached reference image. reference_prompts must be an empty list for anything covered by an image. Also return image_descriptions with your descriptions.");
    }
    if (SA) {
      add("Research already done on the subject (use it and do not contradict it)", [SA.summary, SA.key_facts.join("; "), SA.visual_details.join("; ")].filter(Boolean).join(" | "));
    }
    if (LINK) {
      add("The user shared this page for inspiration (make something original, do not copy it)", [LINK.title, LINK.desc, LINK.kw?.join(", ")].filter(Boolean).join(" | "));
    }
    if (v.tool === "flow") {
      o.push(`The prompts are for Google Flow (Veo 3.1). Each ai_prompt must be one self-contained paragraph in this order: aspect ratio and clip length; camera movement and lens; the subject and ONE clear action; setting; lighting; visual style and realism; audio (ambient sound and effects). Repeat the same character and product description in every shot and keep wardrobe and location continuous. ${v.voice === "say" ? 'Include the voiceover as spoken dialogue in the form: The character says: "...". ' : "No speech inside the clip; the voiceover is added later. "}End every ai_prompt with: No subtitles or on-screen text.`);
    } else {
      o.push("The prompts are for a general text-to-video model. Each ai_prompt must be one detailed self-contained paragraph covering subject, action, setting, camera, lighting, style and aspect ratio.");
    }
    o.push("Voiceover lines must fit their shot length at about 2.5 words per second.");
    if (a.chmode !== "none" || !a.img) {
      o.push("The character field is one sentence describing the main character exactly as used in every prompt.");
    }
    if (v.paste || (val("rf-prov") === "gemini" && useResearch)) {
      o.push("First research the subject (use web search if you have it), the genre’s best practices and what is currently working on short-form video, then apply what you learn. Prefer real, current details over generic advice.");
    }
    o.push(`Return a JSON array of ${n} objects with exactly these keys: [{"title":"","format":"the genre and story structure used","hook":"","character":"","image_descriptions":[{"image":1,"description":""}],"reference_prompts":["prompt to generate a still reference image of the character or product"],"shots":[{"visual":"plain-language description","ai_prompt":"","backup_prompt":"shorter simpler prompt","voiceover":"","on_screen_text":"","sound":"sound effects and ambience","tip":"one director tip"}],"audio":"music direction","cta":"","caption":"","hashtags":["#..."]}]. Each idea must have exactly 5 shots.`);
    return o.join("\n");
  };

  const parseAI = (t) => {
    const raw = String(t || "").replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
    const a = raw.indexOf("[");
    const b = raw.lastIndexOf("]");
    try {
      if (a >= 0 && b > a) {
        const r = JSON.parse(raw.slice(a, b + 1));
        if (Array.isArray(r)) return r;
      }
    } catch {}
    const oa = raw.indexOf("{");
    const ob = raw.lastIndexOf("}");
    try {
      if (oa >= 0 && ob > oa) {
        const o = JSON.parse(raw.slice(oa, ob + 1));
        return o.ideas || [o];
      }
    } catch {}
    return [];
  };

  const build = (f, t, tone, style, plat, extra, real, setting, tool, voice, L, aud, goal, motive, acc) => {
    CUR = L;
    const D = plan(L);
    const TM = times(D);
    const ex = [extra, aud ? `Made to appeal to: ${aud}` : ""].filter(Boolean).join(". ");
    const GN = GEN[f.g] || GEN.edu;
    const T = tone === "auto" ? { light: GN.light, audio: GN.audio } : (TONES[tone] || { light: GN.light, audio: GN.audio });
    const S = STYLES[style] || DEFAULT_STYLE;
    const cams = shuffle(CAMSET[acc.cam] || CAMS);
    const lens = shuffle(LENS);
    const imgs = acc.imgs || [];
    const pidx = hasRole(acc, ["char", "avatar"]);
    const ch = pidx
      ? (imgs[pidx - 1].desc
          ? `the ${imgs[pidx - 1].role === "avatar" ? "avatar presenter" : "main character"} from reference image ${pidx}: ${imgs[pidx - 1].desc} (identical to the image)`
          : `the ${imgs[pidx - 1].role === "avatar" ? "avatar presenter" : "main character"} shown in reference image ${pidx}, identical to it`)
      : (acc.chmode === "none" ? "" : (acc.chmode === "custom" && acc.chtxt ? acc.chtxt : pick(CHARS)));
    const photo = style === "Photorealistic" || style === "Retro film";
    const R = photo ? (REAL[real] || REAL.std) : "consistent anatomy, clean smooth motion, no flicker";
    const amb = AMB[setting] || AMB.any;
    const pr0 = hasRole(acc, ["prod"]);
    const subj = acc.subj || (pr0 ? `the product shown in reference image ${pr0}, identical to it` : "");
    const LT = T.light + (TIMEP[acc.time] ? `, ${TIMEP[acc.time]}` : "");
    const PC = (acc.pal ? `, color palette of ${acc.pal}` : "") + (PACEP[acc.pace] ? `, ${PACEP[acc.pace]}` : "");
    const NEGT = `text, subtitles, watermark, logos, distorted hands, extra fingers, warped faces, flicker, morphing objects${acc.avoid ? `, ${acc.avoid}` : ""}`;
    const RT = tool === "flow" && acc.ratio === "1:1" ? "9:16" : (acc.ratio || "9:16");
    const RP = RT === "9:16" ? "Vertical 9:16" : RT === "16:9" ? "Horizontal 16:9" : "Square 1:1";
    const IMGL = imgs.map((im, k) => imgLine(im, k + 1, k + 1 === pidx)).join(" ");

    const shots = f.shots.map((s, i) => {
      const v0 = rep(s[0], t);
      const v = ch ? v0 : np(v0);
      const vo = rep(s[1], t);
      const sc = (SETS[setting] ? ` ${SETS[setting]}` : "") + (acc.loc ? `, location: ${acc.loc}, with culturally accurate architecture, clothing and details` : "");
      const sfx = `${ACC[i]} over ${amb}`;
      const clip = D[i] <= 4 ? 4 : D[i] <= 6 ? 6 : 8;
      let pr;
      if (tool === "flow") {
        const audLine = `Audio: ${sfx}${voice === "say" ? `. The character says: "${vo}".` : ". No music and no speech."}`;
        pr = `${RP}, ${clip}-second clip. ${cap(cams[i % cams.length])}, ${lens[i]}. ${v}${sc}.${IMGL ? ` ${IMGL}` : ""}${ch ? ` Any person in frame: ${ch}.` : " No people in frame."}${subj ? ` Key subject: ${subj}.` : ""} Lighting: ${LT}. Style: ${S}, ${R}${PC}. Single continuous shot with no cuts.${i > 0 ? " Keep wardrobe, hairstyle and location identical to the previous shot." : ""} ${audLine} No subtitles or on-screen text.${ex ? ` ${ex}.` : ""}`;
      } else {
        pr = `${v}${sc}.${IMGL ? ` ${IMGL}` : ""}${ch ? ` Character: ${ch}.` : " No people in frame."}${subj ? ` Key subject: ${subj}.` : ""} Camera: ${cams[i % cams.length]}, ${lens[i]}. Lighting: ${LT}. Look: ${S}, ${R}${PC}. ${RP}, one continuous ${D[i]} second clip, same character and look as the other shots${ex ? `. Notes: ${ex}` : ""}. Avoid: ${NEGT}.`;
      }
      const alt = `${cap(v)}${sc}.${IMGL ? ` ${IMGL}` : ""}${subj ? ` Key subject: ${subj}.` : ""} ${cap(cams[i % cams.length])}, natural light, realistic, ${RP}.`;
      const lim = Math.round(D[i] * 2.6);
      const fits = vo.split(/\s+/).length <= lim;
      const cont = D[i] > 8
        ? `Continue directly from the end of the previous clip. Same character, setting, lighting and camera direction. The action keeps developing: ${v}. Audio: ${sfx} continuing. No subtitles or on-screen text.`
        : "";
      const lenTxt = `${D[i]} seconds on the timeline. ${D[i] > 8 ? `Generate at 8 seconds, then use the continuation prompt below to reach ${D[i]} seconds.` : `Generate ${clip === 8 ? "an 8" : `a ${clip}`}-second clip${clip > D[i] ? ` and trim it to ${D[i]} seconds.` : "."}`}`;
      return {
        time: TM[i],
        visual: v,
        ai_prompt: pr,
        alt,
        cont,
        voiceover: vo,
        on_screen_text: rep(s[2], t),
        lenTxt,
        neg: tool === "flow" ? NEGT : "",
        sfx,
        tip: TIPS[i] + (fits ? "" : ` Shorten the voiceover to about ${lim} words so it fits this shot.`)
      };
    });

    const steps = tool === "flow"
      ? [
          "Open Flow, start a new project and pick a Veo 3.1 model (Fast to test, Quality for the final). Menu names can differ slightly in your version.",
          "Set the aspect ratio to 9:16, turn audio on, and generate 2 variations per prompt.",
          "Generate shot 1 first. Keep the best frame or clip and use it as a starting frame or reference so the character stays the same in shots 2 to 5.",
          "Generate each shot at the clip length shown, then trim to the exact seconds in the timeline.",
          "Join the clips in Flow’s scene builder or CapCut, add a trending track at low volume, and add captions from the on-screen text."
        ]
      : [
          "Open your video tool and set the aspect ratio to 9:16.",
          "Paste shot 1, generate 2 variations, and keep the best one.",
          "Reuse the best frame or image as a reference so the character stays the same in later shots.",
          "Generate shots 2 to 5, trim each to the seconds shown, and join them in CapCut or a similar editor.",
          "Add music at low volume and captions from the on-screen text."
        ];

    if (imgs.length) {
      steps[2] = "Attach your reference images to every shot (" + imgs.map((im, k) => "Image " + (k + 1) + " = " + ROLES[im.role].toLowerCase()).join(", ") + "). In Flow use Ingredients to Video, or Frames to Video if you want an image as the first frame, and check how many images your tool accepts at once. This keeps everything identical in all shots.";
    }

    const refs = [];
    if (ch && !pidx) {
      refs.push(`Full-body reference image of ${ch}, standing relaxed, front-facing, plain light-grey background, even soft studio lighting, sharp focus, ${S}.`);
    }
    if (subj && !pr0) {
      refs.push(`Product reference image of ${subj}, three-quarter view, plain light-grey background, soft studio lighting, sharp focus, ${S}.`);
    }

    const hook0 = rep(HOOKS[acc.hookst] ? pick(HOOKS[acc.hookst]) : pick(f.hooks), t);
    const hook = aud ? `For ${aud}: ${hook0}` : hook0;
    const tag = t.replace(/[^a-z0-9]+/gi, "");
    const brandTag = acc.brand?.replace(/[^a-z0-9]+/gi, "");
    const tags = [
      ...(tag ? [`#${tag.toLowerCase()}`] : []),
      ...(PLATTAGS[plat] || ["#reels", "#fyp"]),
      "#viral",
      "#aivideo",
      GN.tag,
      ...(brandTag ? [`#${brandTag.toLowerCase()}`] : [])
    ];
    const gg = G[goal] || null;
    const cta = gg ? rep(gg.cta, t) : rep(f.cta, t);
    const strat = [];
    if (aud) strat.push(["Audience", aud]);
    if (gg) strat.push(["Goal", gg.label]);
    if (motive) strat.push(["Motive", motive]);
    if (acc.brand) strat.push(["Brand", acc.brand]);
    if (gg) {
      strat.push(["Viewers should feel", gg.feel]);
      strat.push(["Success signal to watch", gg.metric]);
      gg.tips.forEach((x) => strat.push(["Goal tip", x]));
    }

    const googleHelps = [
      { label: `Search Google.com for "${t}" ideas & trends`, url: googleUrl(`${t} ${plat} video ideas`) },
      { label: `Search Google.com for viral hooks about "${t}"`, url: googleUrl(`${t} viral hooks short video`) },
      { label: `Search Google.com for top questions people ask about "${t}"`, url: googleUrl(`common questions about ${t}`) }
    ];

    return {
      title: rep(f.title, t),
      format: f.format,
      character: ch,
      imgNote: imgs.length ? "Attach your " + imgs.length + " reference image" + (imgs.length > 1 ? "s" : "") + " to every shot: " + imgs.map((im, k) => "Image " + (k + 1) + " = " + ROLES[im.role].toLowerCase()).join("; ") + ". The prompts below describe each image in words and tell the AI to keep it identical." : "",
      refs,
      len: L,
      steps,
      upgrades: shuffle(UPG).slice(0, 3),
      googleHelps,
      hook,
      shots,
      audio: T.audio,
      cta,
      caption: `${hook} ${cta}${acc.brand ? ` — ${acc.brand}` : ""}`,
      strategy: strat,
      hashtags: tags
    };
  };

  const mkBuild = (f, v) =>
    build(f, v.t, v.tone, v.style, v.plat, v.extra, v.real, v.setting, v.tool, v.voice, v.L, v.aud, v.goal, v.motive, v.acc);

  const fromAI = (x, base, v) => {
    const D = plan(v.L);
    const TM = times(D);
    const sh = (x.shots || []).slice(0, 5);
    const shots = Array.from({ length: 5 }, (_, i) => {
      const s = sh[i] || {};
      const clip = D[i] <= 4 ? 4 : D[i] <= 6 ? 6 : 8;
      const vis = clean(s.visual);
      const vo = clean(s.voiceover);
      const lim = Math.round(D[i] * 2.6);
      const fit = vo.split(/\s+/).length <= lim;
      return {
        time: TM[i],
        visual: vis,
        ai_prompt: clean(s.ai_prompt) || vis,
        alt: clean(s.backup_prompt),
        cont: D[i] > 8 ? `Continue directly from the end of the previous clip. Same character, setting, lighting and camera direction. The action keeps developing: ${vis}. No subtitles or on-screen text.` : "",
        voiceover: vo,
        on_screen_text: clean(s.on_screen_text),
        lenTxt: `${D[i]} seconds on the timeline. ${D[i] > 8 ? `Generate at 8 seconds, then use the continuation prompt below to reach ${D[i]} seconds.` : `Generate ${clip === 8 ? "an 8" : `a ${clip}`}-second clip${clip > D[i] ? ` and trim it to ${D[i]} seconds.` : "."}`}`,
        neg: base.shots[i].neg,
        sfx: clean(s.sound),
        tip: clean(s.tip) + (fit ? "" : ` Shorten the voiceover to about ${lim} words so it fits this shot.`)
      };
    });

    const tags = (x.hashtags || [])
      .map((h) => {
        const s = String(h).replace(/\s+/g, "");
        return s.charAt(0) === "#" ? s : `#${s}`;
      })
      .slice(0, 10);

    return {
      title: clean(x.title) || base.title,
      format: clean(x.format) || "AI-written",
      character: v.acc.chmode === "none" ? "" : (clean(x.character) || base.character),
      imgNote: base.imgNote ? base.imgNote + (x.image_descriptions?.length ? " AI descriptions: " + x.image_descriptions.map((d) => `Image ${d?.image}: ${clean(d?.description)}`).join(" | ") : "") : "",
      refs: x.reference_prompts?.length ? x.reference_prompts.map(clean).slice(0, 2) : base.refs,
      len: v.L,
      steps: base.steps,
      upgrades: base.upgrades,
      googleHelps: base.googleHelps,
      strategy: base.strategy,
      hook: clean(x.hook) || base.hook,
      shots,
      audio: clean(x.audio) || base.audio,
      cta: clean(x.cta) || base.cta,
      caption: clean(x.caption) || base.caption,
      hashtags: tags.length ? tags : base.hashtags
    };
  };

  const askAI = async (cfg, v, brief, n) => {
    RES = null;
    const gsel = $("rf-genre");
    const gl = gsel && gsel.options ? gsel.options[gsel.selectedIndex].text : "Auto";
    const spec = buildSpec(v, brief, n, gl, Boolean(cfg.research));
    const images = IMGS.map(({ mime, data }) => ({ mime, data }));
    const txt = cfg.prov === "gemini" ? await callGemini(cfg, SYS, spec, images) : await callOAI(cfg, SYS, spec, images);
    const arr = parseAI(txt);
    if (!arr.length) throw new Error("The AI reply wasn’t in the expected format. Please try again.");
    const base = mkBuild(pickF(1, val("rf-genre", "auto"))[0], v);
    return arr.slice(0, n).map((x) => fromAI(x, base, v));
  };

  const showResearch = () => {
    if (!RES || (!RES.sources.length && !RES.entry)) return;
    const panel = el("div", "rf-panel");
    panel.appendChild(el("div", "rf-k", "Research sources used by the AI"));
    RES.sources.forEach((w) => {
      if (!/^https?:\/\//i.test((w && w.uri) || "")) return;
      const a = document.createElement("a");
      a.href = w.uri;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = w.title || w.uri;
      const d = el("div");
      d.appendChild(a);
      panel.appendChild(d);
    });
    if (RES.entry) {
      const f = document.createElement("iframe");
      f.setAttribute("sandbox", "allow-popups allow-popups-to-escape-sandbox");
      f.srcdoc = RES.entry;
      f.style.cssText = "width:100%;height:70px;border:0;margin-top:8px";
      panel.appendChild(f);
    }
    const out = $("rf-out");
    if (out) out.insertBefore(panel, out.firstChild);
  };

  const showScore = (t) => {
    const a = getAcc();
    let pts = 0;
    const tips = [];
    [
      [t.split(/\s+/).length >= 3, 14, "Make the subject more specific, for example “ISO 27001 audit tips for small IT teams”."],
      [a.img, 10, "Add your own image so the character, product or place looks exactly right."],
      [Boolean(a.subj || a.img), 18, "Describe the key subject or product: shape, color, material, size."],
      [Boolean(a.loc), 10, "Add a location so settings and details look culturally accurate."],
      [Boolean(val("rf-aud").trim()), 6, "Add a target audience."],
      [val("rf-goal", "auto") !== "auto", 6, "Choose what you want from the video."],
      [Boolean(val("rf-motive").trim()), 4, "Add the motive behind the video."],
      [a.chmode !== "auto" || Boolean(hasRole(a, ["char", "avatar"])), 8, "Choose or describe the main character, or pick no people."],
      [Boolean(a.time || a.pal), 6, "Pick a time of day or a color palette."],
      [Boolean(a.avoid), 4, "List anything the video must avoid."],
      [Boolean(val("rf-extra").trim()), 4, "Add notes about mood or style."],
      [Boolean(a.cam || a.pace), 4, "Pick a camera style or pacing."],
      [Boolean(a.brand), 3, "Add your brand or channel name."],
      [Boolean(a.hookst), 3, "Pick a hook style."]
    ].forEach(([ok, score, tip]) => {
      if (ok) pts += score;
      else tips.push(tip);
    });

    const box = el("div", "rf-panel");
    box.appendChild(el("div", "rf-k", `Prompt accuracy: ${pts}%`));
    if (tips.length) {
      box.appendChild(el("div", null, "To make the prompts more precise, add:"));
      tips.slice(0, 4).forEach((x) => box.appendChild(el("div", null, `• ${x}`)));
    } else {
      box.appendChild(el("div", null, "Great. Your inputs cover everything the prompts need."));
    }
    const out = $("rf-out");
    if (out) out.insertBefore(box, out.firstChild);
  };

  const asText = (i) => {
    let s = `${i.title}\n\nHOOK: ${i.hook}\n\n`;
    i.shots.forEach((x) => {
      s += `[${x.time}] ${x.visual}\nCLIP: ${x.lenTxt}\nAI PROMPT: ${x.ai_prompt}\nSOUND: ${x.sfx}\nTIP: ${x.tip}\nVO: ${x.voiceover}\nON-SCREEN: ${x.on_screen_text}\n\n`;
    });
    return `${s}AUDIO: ${i.audio}\nCTA: ${i.cta}\nCAPTION: ${i.caption}\n${i.hashtags.join(" ")}`;
  };

  const render = (list) => {
    const out = $("rf-out");
    if (!out) return;
    out.textContent = "";
    list.forEach((i, n) => {
      const c = el("div", "rf-panel rf-idea");
      c.appendChild(el("h3", null, `${n + 1}. ${i.title}`));
      const m = el("div");
      m.appendChild(el("span", "rf-tag", `${i.len} sec`));
      m.appendChild(el("span", "rf-tag", i.format));
      c.appendChild(m);

      const h = el("div", "rf-hook");
      h.appendChild(el("div", "rf-k", "Hook (0–3s)"));
      h.appendChild(el("div", null, i.hook));
      c.appendChild(h);

      line(c, "Main character (reused in every prompt)", i.character || "No people (objects and scenery only)");

      if (i.strategy.length) {
        const sb = el("div", "rf-hook");
        sb.appendChild(el("div", "rf-k", "Strategy for this reel"));
        i.strategy.forEach((r) => sb.appendChild(el("div", null, `${r[0]}: ${r[1]}`)));
        c.appendChild(sb);
      }

      if (i.googleHelps?.length) {
        const gb = el("div", "rf-hook");
        gb.appendChild(el("div", "rf-k", "Google.com research helpers"));
        i.googleHelps.forEach((gItem) => {
          const row = el("div");
          const a = document.createElement("a");
          a.href = gItem.url;
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = gItem.label;
          row.appendChild(a);
          gb.appendChild(row);
        });
        c.appendChild(gb);
      }

      if (i.imgNote) {
        const nb = el("div", "rf-hook");
        nb.appendChild(el("div", "rf-k", "Your reference image"));
        nb.appendChild(el("div", null, i.imgNote));
        c.appendChild(nb);
      }

      if (i.refs.length) {
        const rb = el("div", "rf-hook");
        rb.appendChild(el("div", "rf-k", "Step 0: reference images (generate these first, then reuse them in every shot)"));
        i.refs.forEach((r) => rb.appendChild(el("div", null, `• ${r}`)));
        c.appendChild(rb);
      }

      const hb = el("div", "rf-hook");
      hb.appendChild(el("div", "rf-k", "How to generate this reel"));
      i.steps.forEach((st, k) => hb.appendChild(el("div", null, `${k + 1}. ${st}`)));
      c.appendChild(hb);

      i.shots.forEach((x) => {
        const d = el("div", "rf-shot");
        const t = el("div");
        t.appendChild(el("b", null, x.time));
        d.appendChild(t);
        line(d, "Visual", x.visual);
        line(d, "AI prompt", x.ai_prompt);
        line(d, "Simpler backup prompt (use if the result looks wrong)", x.alt);
        if (x.cont) line(d, "Continuation prompt", x.cont);
        if (x.neg) line(d, "Negative prompt (paste in the negative prompt box if your tool has one)", x.neg);
        line(d, "Voiceover", x.voiceover);
        line(d, "On-screen text (add in your editor)", x.on_screen_text);
        line(d, "Clip length", x.lenTxt);
        line(d, "Sound", x.sfx);
        line(d, "Director tip", x.tip);

        const b = el("button", "rf-btn", "Copy AI prompt");
        b.type = "button";
        b.onclick = () => copy(x.ai_prompt, b);
        d.appendChild(b);

        const bp = el("button", "rf-btn", "Copy prompt + voiceover");
        bp.type = "button";
        bp.style.marginLeft = "6px";
        bp.onclick = () => copy(shotText(x), bp);
        d.appendChild(bp);

        c.appendChild(d);
      });

      line(c, "Audio", i.audio);
      line(c, "Call to action", i.cta);
      line(c, "Caption", i.caption);
      line(c, "Hashtags", i.hashtags.join(" "));

      const ub = el("div", "rf-hook");
      ub.appendChild(el("div", "rf-k", "Ideas to make it even better"));
      i.upgrades.forEach((u) => ub.appendChild(el("div", null, `• ${u}`)));
      c.appendChild(ub);

      const b2 = el("button", "rf-btn", "Copy full idea");
      b2.type = "button";
      b2.style.marginTop = "10px";
      b2.onclick = () => copy(asText(i), b2);
      c.appendChild(b2);

      const b3 = el("button", "rf-btn", "Copy all prompts + voiceovers");
      b3.type = "button";
      b3.style.cssText = "margin:10px 0 0 6px";
      b3.onclick = () => copy(i.shots.map(shotText).join("\n\n"), b3);
      c.appendChild(b3);

      const b4 = el("button", "rf-btn", "Copy voiceover script only");
      b4.type = "button";
      b4.style.cssText = "margin:10px 0 0 6px";
      b4.onclick = () => copy(i.shots.map((x) => x.voiceover).join(" "), b4);
      c.appendChild(b4);

      out.appendChild(c);
    });
  };

  const SA_SYS = "You are a careful research assistant for a video creator. Research the subject with Google Search, then reply with ONLY valid JSON. Never invent facts. If something is uncertain, leave it out.";
  const parseObj = (t) => {
    try {
      const s = String(t || "");
      const a = s.indexOf("{");
      const b = s.lastIndexOf("}");
      return a >= 0 && b > a ? JSON.parse(s.slice(a, b + 1)) : null;
    } catch {
      return null;
    }
  };
  const listOf = (x) => (Array.isArray(x) ? x.map((y) => clean(String(y))).filter(Boolean) : []);
  const showSubject = (a, sources) => {
    SA = a;
    const box = $("rf-sa");
    if (!box) return;
    box.textContent = "";
    const p = el("div", "rf-panel");
    p.appendChild(el("div", "rf-k", "What I found about your subject"));
    if (a.summary) line(p, "Summary", a.summary);
    if (a.key_facts.length) line(p, "Key facts", a.key_facts.join(" · "));
    if (a.visual_details.length) line(p, "What it looks like", a.visual_details.join(" · "));
    if (a.audience) line(p, "Who cares about it", a.audience);
    if (a.keywords.length) line(p, "Keywords", a.keywords.join(", "));
    if (a.angles.length) {
      p.appendChild(el("div", "rf-k", "Fresh angles (click one to use it as your brief)"));
      const ch = el("div", "rf-chips");
      a.angles.forEach((x) => { const b = el("button", "rf-chip", x); b.type = "button"; b.onclick = () => { if ($("rf-brief")) $("rf-brief").value = x; }; ch.appendChild(b); });
      p.appendChild(ch);
    }
    if (sources?.length) {
      p.appendChild(el("div", "rf-k", "Sources found by Google Search"));
      sources.forEach((w) => { const l = document.createElement("a"); l.href = w.uri; l.target = "_blank"; l.rel = "noopener"; l.textContent = w.title || w.uri; const d = el("div"); d.appendChild(l); p.appendChild(d); });
    }
    p.appendChild(el("p", null, "Always double-check facts before you publish."));
    box.appendChild(p);
    if ($("rf-subj") && !$("rf-subj").value && a.visual_details.length) $("rf-subj").value = a.visual_details.join("; ").slice(0, 220);
    if ($("rf-aud") && !$("rf-aud").value && a.audience) $("rf-aud").value = a.audience.slice(0, 120);
  };
  const saPasteBox = (gurl, s) => {
    const box = $("rf-sa");
    if (!box) return;
    box.textContent = "";
    const p = el("div", "rf-panel");
    p.appendChild(el("div", "rf-k", "Google.com Research Helper"));

    const links = [
      { label: `Search Google.com for "${s}"`, url: gurl },
      { label: `Search Google.com for "${s}" tips & facts`, url: googleUrl(`${s} tips and facts`) },
      { label: `Search Google.com for "${s}" video ideas`, url: googleUrl(`${s} short video ideas`) }
    ];
    links.forEach((item) => {
      const row = el("div");
      const l = document.createElement("a");
      l.href = item.url;
      l.target = "_blank";
      l.rel = "noopener";
      l.textContent = item.label;
      row.appendChild(l);
      p.appendChild(row);
    });

    p.appendChild(el("div", null, "Paste titles, snippets, or notes you found on Google.com:"));
    const ta = document.createElement("textarea");
    ta.rows = 4; ta.id = "rf-sa-paste";
    p.appendChild(ta);
    const b = el("button", "rf-btn", "Turn this into notes");
    b.type = "button"; b.style.marginTop = "8px";
    b.onclick = () => {
      const t = clean(ta.value);
      if (t.length < 20) { if ($("rf-sa-msg")) $("rf-sa-msg").textContent = "Paste a little more text first."; return; }
      if ($("rf-sa-msg")) $("rf-sa-msg").textContent = "";
      showSubject({ summary: t.slice(0, 300), key_facts: [], visual_details: [], audience: "", keywords: topWords(t, 8), angles: [] }, []);
    };
    p.appendChild(b);
    box.appendChild(p);
  };
  on("rf-topic", "input", () => { SA = null; });
  on("rf-sa-go", "click", async () => {
    const s = val("rf-topic").trim() || val("rf-brief").trim();
    const m = $("rf-sa-msg");
    if (!s) { if (m) m.textContent = "Type your subject first."; return; }
    const gurl = googleUrl(s);
    const cfg = { ...readAiCfg(false), research: true };

    if (!isAiEnabled() || !cfg.key) {
      try { window.open(gurl, "_blank", "noopener"); } catch {}
      if (m) m.textContent = "Opened Google.com for your subject. Paste anything useful below to turn it into notes, or choose “Use AI with my own API key” above.";
      saPasteBox(gurl, s);
      return;
    }

    if (m) m.textContent = "Researching your subject on Google…";
    if ($("rf-sa-go")) $("rf-sa-go").disabled = true;
    RES = null;
    try {
      const spec = `Subject: ${s}\nResearch this subject on Google. Return JSON with these keys: summary (2 to 3 sentences), key_facts (up to 6 short verified facts), visual_details (up to 6 details of what it looks like that help write video prompts), audience (who is interested in it), keywords (up to 8), angles (up to 6 original short-video angles).`;
      const txt = cfg.prov === "gemini" ? await callGemini(cfg, SA_SYS, spec) : await callOAI({ ...cfg, research: false }, SA_SYS, spec);
      const o = parseObj(txt);
      if (!o) throw new Error("The AI reply wasn’t in the expected format. Please try again.");
      const sources = (RES?.sources || []).filter((w) => /^https?:\/\//i.test(w?.uri || ""));
      RES = null;
      showSubject({ summary: clean(String(o.summary || "")), key_facts: listOf(o.key_facts), visual_details: listOf(o.visual_details), audience: clean(String(o.audience || "")), keywords: listOf(o.keywords), angles: listOf(o.angles) }, sources);
      if (m) m.textContent = cfg.prov === "gemini" ? "" : "Note: this provider can’t search Google, so these notes come from the AI’s own knowledge.";
    } catch (e) {
      if (m) m.textContent = `Couldn’t analyze the subject automatically: ${e?.message || "unknown error"}. Use the Google.com results instead.`;
      saPasteBox(gurl, s);
    }
    if ($("rf-sa-go")) $("rf-sa-go").disabled = false;
  });

  on("rf-req-copy", "click", () => copy(val("rf-req"), $("rf-req-copy")));
  on("rf-rep-go", "click", () => {
    const m = $("rf-msg");
    const arr = parseAI(val("rf-rep").trim());
    if (!PB) {
      if (m) m.textContent = "Click Generate ideas first.";
      return;
    }
    if (!arr.length) {
      if (m) m.textContent = "I couldn’t read that reply. Paste the whole JSON reply from the AI, or ask it to “reply with the JSON only”.";
      return;
    }
    const base = mkBuild(pickF(1, val("rf-genre", "auto"))[0], PB.v);
    const list = arr.slice(0, 5).map((x) => fromAI(x, base, PB.v));
    if (m) m.textContent = "";
    RES = null;
    render(list);
    showScore(PB.t);
    if ($("rf-go")) $("rf-go").textContent = "Generate new ideas";
  });

  on("rf-go", "click", async () => {
    let t = val("rf-topic").trim();
    const brief = val("rf-brief").trim();
    const m = $("rf-msg");
    const mode = val("rf-mode", "tpl");
    const ai = mode === "ai";
    const btn = $("rf-go");
    let list = null;

    if (!t && !brief) {
      if (m) m.textContent = "Please enter a subject first.";
      return;
    }
    if (!t) t = brief.split(/[.!?\n]/)[0].slice(0, 80);

    const lenVal = val("rf-len", "30");
    const L = lenVal === "c"
      ? parseInt(val("rf-clen", "30"), 10)
      : parseInt(lenVal, 10);
    if (!(L >= 10 && L <= 90)) {
      if (m) m.textContent = "Please enter a video length between 10 and 90 seconds.";
      return;
    }

    if (m) m.textContent = "";
    const n = parseInt(val("rf-n", "3"), 10) || 3;
    const v = vals(t, L);

    if (mode === "paste") {
      const gs = $("rf-genre");
      const gl = gs && gs.options ? gs.options[gs.selectedIndex].text : "Auto";
      v.paste = true;
      PB = { v, t };
      if ($("rf-req")) $("rf-req").value = `${SYS}\n\n${buildSpec(v, brief, Math.min(n, 5), gl, checked("rf-research"))}`;
      if ($("rf-rep")) $("rf-rep").value = "";
      show("rf-bridge", true, "block");
      if (m) m.textContent = "Copy the request below into Gemini or ChatGPT, then paste its reply back here.";
      return;
    }

    if (ai) {
      const cfg = readAiCfg(true);
      if (!cfg.key) {
        if (m) m.textContent = "Enter your API key in the optional AI section to use AI mode, or switch back to Built-in templates.";
        return;
      }
      if (btn) btn.disabled = true;
      if (m) m.textContent = "Researching and writing your ideas with your API key…";
      try {
        list = await askAI(cfg, v, brief, Math.min(n, 5));
        if (m) m.textContent = "";
      } catch (e) {
        RES = null;
        const msgText = e?.message || "unknown error";
        if (m) m.textContent = `The AI request didn’t work: ${msgText}. Showing built-in template ideas with Google.com helpers instead.`;
      }
      if (btn) btn.disabled = false;
    }

    if (!list) {
      list = pickF(n, val("rf-genre", "auto")).map((f) => mkBuild(f, v));
    }
    render(list);
    if (list && RES) showResearch();
    showScore(t);
    if (btn) btn.textContent = "Generate new ideas";
  });
})();
