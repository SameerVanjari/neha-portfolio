import Link from "next/link";
import { CaseVideo } from "@/components/case/CaseVideo";

type Fact = { label: string; value: string; note: string; icon: string };
type Step = { title: string; body: string };
type NoteCard = { label: string; title: string; body: string };
type ImageSize = { width: number; height: number };

export type PhysicalCaseConfig = {
  id: string;
  title: string;
  meta: string;
  year: string;
  description: string;
  role: string;
  roleNote: string;
  cta: string;
  accent: string;
  accentText: string;
  paper: string;
  ink: string;
  heroBg: string;
  factsBg: string;
  darkBand: string;
  darkCard: string;
  heroText: string;
  heroMuted: string;
  factMuted: string;
  darkMuted: string;
  heroImage: string;
  heroImageAlt: string;
  video?: string;
  heroTop: number;
  imageSizes: {
    hero: ImageSize;
    brief: ImageSize;
    how: ImageSize;
    prototype: ImageSize;
  };
  facts: Fact[];
  brief: {
    eyebrow: string;
    title: string;
    cardLead: string;
    cardBody: string;
    image: string;
    imageAlt: string;
    caption: string;
    label: string;
    chips: string[];
    thenLabel: string;
    thenChip: string;
  };
  how: {
    eyebrow: string;
    title: string;
    note: string;
    steps: Step[];
    image: string;
    imageAlt: string;
    caption: string;
    cards: NoteCard[];
  };
  prototype: {
    eyebrow: string;
    title: string;
    note: string;
    image: string;
    imageAlt: string;
    caption: string;
    cards: NoteCard[];
  };
  closing: string;
  previous: { href: string; meta: string; title: string; note: string; image: string };
  next: { href: string; meta: string; title: string; note: string; image: string };
};

const icon = (folder: string, name: string) => `/case/${folder}/${name}.svg`;
const image = (folder: string, name: string) => `/case/${folder}/${name}.png`;

const SWAP: PhysicalCaseConfig = {
  id: "swap-world",
  title: "Steer the rhino, save the forest",
  meta: "Product Design · Game + hardware · 2019",
  year: "2019",
  description:
    "SWAP – The World is a Unity forest-defence game played from the rhino’s side, steered with a thumb joystick I wired to an Arduino UNO. I wanted young players to physically take nature’s side.",
  role: "Solo project: research, concept, hardware and build",
  roleNote: "Master’s in Immersive Media Design, MIT Institute of Design",
  cta: "See how it’s played",
  accent: "#8bd43f",
  accentText: "#1e8f3a",
  paper: "#f4f5f4",
  ink: "#1b1a33",
  heroBg: "#0b2714",
  factsBg: "#081d0f",
  darkBand: "#17452a",
  darkCard: "#1f5a33",
  heroText: "#f1f0fa",
  heroMuted: "#c4daba",
  factMuted: "#96b28c",
  darkMuted: "#afc8a5",
  heroImage: image("swap-world", "hero"),
  heroImageAlt: "SWAP – The World forest-defence game and rhino controller",
  video: "/case/swap-world/swap-game.mp4",
  heroTop: 80,
  imageSizes: {
    hero: { width: 600, height: 450 },
    brief: { width: 460, height: 345 },
    how: { width: 1036, height: 607 },
    prototype: { width: 1036, height: 287 },
  },
  facts: [
    { label: "AUDIENCE", value: "Young players", note: "Awareness of deforestation", icon: icon("swap-world", "audience") },
    { label: "HARDWARE", value: "Arduino UNO", note: "Analog thumb-joystick module", icon: icon("swap-world", "hardware") },
    { label: "BUILD", value: "Unity 3D game", note: "Two builds, playtested", icon: icon("swap-world", "build") },
    { label: "SOFTWARE", value: "Arduino IDE, Visual Studio", note: "Joystick input to rhino movement", icon: icon("swap-world", "software") },
  ],
  brief: {
    eyebrow: "The idea",
    title: "Swap who owns the world",
    cardLead: "Design a game on a social cause that reaches young people: the right game, with the right target.",
    cardBody: "In SWAP the forest belongs to the animals. The Rescuer Rhino defends his trees, and the hunter cutting them down is the threat.",
    image: image("swap-world", "brief"),
    imageAlt: "SWAP brainstorming and working circuit",
    caption: "Brainstorm: the shift from a human world to an animal world",
    label: "PROCESS",
    chips: ["Capture", "Brainstorm", "Prototype", "Playtest"],
    thenLabel: "THEN",
    thenChip: "Iterate and implement",
  },
  how: {
    eyebrow: "How it’s played",
    title: "From a thumb on a joystick to a rhino on screen",
    note: "I built this as an IoT project. Instead of a keyboard, the player holds an analog joystick wired to an Arduino UNO, and every push becomes the rhino’s movement in Unity.",
    steps: [
      { title: "Push the stick", body: "The player tilts the thumb joystick to steer the rhino through the forest." },
      { title: "Arduino reads it", body: "The UNO reads the stick’s two analog axes from the breadboard wiring." },
      { title: "Sent to the PC", body: "The board streams the readings over USB to the computer running the game." },
      { title: "The rhino moves", body: "C# scripts in Unity map the input onto the rhino as he defends his trees." },
    ],
    image: image("swap-world", "how-it-works"),
    imageAlt: "Arduino UNO joystick rig connected to the SWAP game",
    caption: "The working rig: Arduino UNO, the joystick module, and the game on screen",
    cards: [
      { label: "", title: "Joystick module", body: "An analog thumb-stick on a breadboard, wired to the UNO for power and its two axis readings." },
      { label: "", title: "Arduino IDE", body: "Used to program the UNO to read the joystick and pass its values to the game." },
      { label: "", title: "Unity 3D + Visual Studio", body: "The engine for the forest, characters and UI, scripted in C#." },
    ],
  },
  prototype: {
    eyebrow: "Playtest and iterate",
    title: "Two builds, and a forest worth defending",
    note: "I scored build one out of four on every UI and environment element. Placement scored 1, and terrain, texture, animations and sound scored 2. In build two, each of those reached 4.",
    image: image("swap-world", "prototype"),
    imageAlt: "SWAP game comparison between the first and second build",
    caption: "Build one (left): a flat field and sparse trees. Build two (right): a dense forest, a mission prompt and a minimap",
    cards: [
      { label: "CHARACTERS", title: "A rescuer and a destroyer", body: "The player steers the rhino. The hunters are cloned and animated by script so they keep coming." },
      { label: "ITERATE", title: "Placement, terrain, sound", body: "The weakest-scoring elements were reworked first, with new animations throughout." },
      { label: "SHIPPED", title: "Missions and a win state", body: "New title art, a “Save your trees” mission, a minimap and a “Hurray, you did it” finish." },
    ],
  },
  closing: "SWAP – The World, a virtual reality game integrated with IoT. Solo project, guided by Prof. Atul Wadkar, Prof. Bhushan Pawar and Prof. Shakti Banerjee. Next: a two-player mode (rhino vs hunter), character choice and levels.",
  previous: { href: "/projects/interactive-learning-aid", meta: "Previous · Product Design · Physical computing", title: "Interactive Learning Aid", note: "Arduino learning aid for children aged 3 to 5", image: "/case/interactive-learning-aid/ila-01-cover.jpg" },
  next: { href: "/projects/broken-mile", meta: "Next · XR · VR training", title: "The Broken Mile", note: "VR Awards finalist, live on Meta Quest", image: "/images/millennium/hook-squirrel-chew.jpg" },
};

const PHYSIO: PhysicalCaseConfig = {
  id: "physiotraining",
  title: "Train your hands on a virtual patient",
  meta: "XR · Gesture-based training · Academic, 2019",
  year: "2019",
  description:
    "PhysioTrain is a Unity training simulation for physiotherapy students. Leap Motion tracks the learner’s hands, so they can examine a 3D patient, find the pain area and see which hand techniques suit each body part.",
  role: "Concept, interaction design and Unity prototype",
  roleNote: "Master’s in Immersive Media Design, MIT Institute of Design",
  cta: "See the prototype",
  accent: "#5cc8ff",
  accentText: "#1e6ec8",
  paper: "#f4f5f4",
  ink: "#1b1a33",
  heroBg: "#11163d",
  factsBg: "#0a0d28",
  darkBand: "#2c3591",
  darkCard: "#3c47aa",
  heroText: "#f1f0fa",
  heroMuted: "#c8d4f5",
  factMuted: "#96a5dc",
  darkMuted: "#b2c0eb",
  heroImage: image("physiotraining", "hero"),
  heroImageAlt: "PhysioTrain virtual rehabilitation therapy interface",
  video: "/case/physiotraining/physiotraining.mp4",
  heroTop: 80,
  imageSizes: {
    hero: { width: 600, height: 450 },
    brief: { width: 460, height: 277 },
    how: { width: 1036, height: 529 },
    prototype: { width: 1036, height: 461 },
  },
  facts: [
    { label: "AUDIENCE", value: "Physiotherapy students", note: "Learning hand techniques", icon: icon("physiotraining", "audience") },
    { label: "HARDWARE", value: "Leap Motion", note: "Optical hand and finger tracking", icon: icon("physiotraining", "hardware") },
    { label: "BUILD", value: "Unity 3D simulation", note: "Virtual clinic and patient", icon: icon("physiotraining", "build") },
    { label: "SOFTWARE", value: "Interaction Manager", note: "Gesture code for zoom, rotate, pan", icon: icon("physiotraining", "software") },
  ],
  brief: {
    eyebrow: "The problem",
    title: "Flat X-rays, and a dummy that can’t answer back",
    cardLead: "Design a physiotherapy training module that helps students learn and perform therapy more efficiently.",
    cardBody: "Students study pain areas on 2D X-rays, checking them again and again, then practise on dummies that give no feedback on pressure or on which technique suits which body part.",
    image: image("physiotraining", "brief"),
    imageAlt: "PhysioTrain virtual clinic scene",
    caption: "The virtual clinic, built in Unity",
    label: "ESSENTIAL",
    chips: ["Experiential", "Interactive", "Communicative", "Playable"],
    thenLabel: "DESIRED",
    thenChip: "Integration of AI",
  },
  how: {
    eyebrow: "How it works",
    title: "Hands in the air, hands on the patient",
    note: "Leap Motion tracks the learner’s hands. An interaction manager and gesture code turn those movements into actions on the virtual patient.",
    steps: [
      { title: "Raise your hands", body: "Leap Motion tracks both hands and every finger above the sensor." },
      { title: "Choose a body part", body: "Arm, body, head, neck or spine: pick the area to examine." },
      { title: "Move the view", body: "Gestures zoom, rotate and pan, so the area can be studied from any side." },
      { title: "Work on the patient", body: "With ragdoll physics, the learner’s tracked hands move the patient’s limbs directly." },
    ],
    image: image("physiotraining", "how-it-works"),
    imageAlt: "Unity prototype showing tracked hands interacting with a ragdoll patient",
    caption: "Prototyping in Unity: tracked Leap Motion hands interacting with the ragdoll patient",
    cards: [
      { label: "", title: "Leap Motion", body: "An optical sensor that tracks hands and fingers, with no controller to hold." },
      { label: "", title: "Unity 3D", body: "The engine for the clinic, the patient and the interaction scripts." },
      { label: "", title: "Interaction Manager", body: "Leap Motion’s interaction engine, plus custom gesture code for zoom, rotate and pan." },
    ],
  },
  prototype: {
    eyebrow: "Prototype",
    title: "A patient you can turn, zoom and move",
    note: "The prototype puts a ragdoll patient in a virtual clinic. Its joints respond to the learner’s tracked hands, and a yaw gesture zooms the view.",
    image: image("physiotraining", "prototype"),
    imageAlt: "PhysioTrain working virtual patient prototype",
    caption: "The working prototype: a tracked hand moving the patient’s arm in the virtual clinic",
    cards: [
      { label: "SCENE", title: "A virtual clinic", body: "A treatment room with anatomy posters, a bed and shelves, built in Unity." },
      { label: "INPUT", title: "Gesture controls", body: "Zoom, rotate and pan the area with hand gestures alone." },
      { label: "NEXT", title: "AI-guided practice", body: "The desired next step: AI that recommends techniques and checks whether pressure is right." },
    ],
  },
  closing: "PhysioTrain: Virtual Rehabilitation Therapy in Leap Motion. An academic project for my Master’s in Immersive Media Design at MIT Institute of Design, built in Unity, 2019, guided by Prof. Bhushan Pawar and Prof. Shakti Banerjee. The concept also includes 3D X-rays that help learners find pain points.",
  previous: { href: "/projects/swap-world", meta: "Previous · Product Design · Game + hardware", title: "SWAP – The World", note: "Arduino joystick game built in Unity", image: "/case/swap-world/hero.png" },
  next: { href: "/projects/broken-mile", meta: "Next · XR · VR training", title: "The Broken Mile", note: "VR Awards finalist, live on Meta Quest", image: "/images/millennium/hook-squirrel-chew.jpg" },
};

const RAJASTHAN: PhysicalCaseConfig = {
  id: "experience-rajasthan",
  title: "Rajasthan, told through its colours",
  meta: "XR · VR set design · Academic exploration, 2019",
  year: "2019",
  description:
    "Experience Rajasthan is a VR set concept for Rajasthan Tourism: a walkthrough of five cities, each known by a colour. Look through the lens for a story, walk through a coloured panel, and arrive in the city.",
  role: "Concept, set design and VR development",
  roleNote: "Master’s in Immersive Media Design, MIT Institute of Design",
  cta: "See the final concept",
  accent: "#f4aa32",
  accentText: "#b26218",
  paper: "#f4f5f4",
  ink: "#1b1a33",
  heroBg: "#4a1228",
  factsBg: "#340c1c",
  darkBand: "#7a1e42",
  darkCard: "#923058",
  heroText: "#f1f0fa",
  heroMuted: "#f5d6de",
  factMuted: "#d6a0b0",
  darkMuted: "#e8beca",
  heroImage: image("experience-rajasthan", "hero"),
  heroImageAlt: "Experience Rajasthan VR bioscope set",
  video: "/case/experience-rajasthan/experience-rajasthan.mp4",
  heroTop: 125,
  imageSizes: {
    hero: { width: 600, height: 360 },
    brief: { width: 460, height: 305 },
    how: { width: 1036, height: 320 },
    prototype: { width: 1036, height: 433 },
  },
  facts: [
    { label: "AUDIENCE", value: "Tourists, designers, researchers", note: "For a show, on media and live", icon: icon("experience-rajasthan", "audience") },
    { label: "FORMAT", value: "Experiential VR set", note: "Eye gaze, teleport and grab", icon: icon("experience-rajasthan", "hardware") },
    { label: "PROCESS", value: "Three concepts", note: "Floating cubes, cube set, bioscope", icon: icon("experience-rajasthan", "build") },
    { label: "SOFTWARE", value: "3ds Max + Unity", note: "Modelled, then made interactive", icon: icon("experience-rajasthan", "software") },
  ],
  brief: {
    eyebrow: "The idea",
    title: "Five cities, five colours, one set",
    cardLead: "Design a set with a story behind it, so audiences experience Rajasthan through colour perception and interaction.",
    cardBody: "Each city is known by its colour: Bikaner red, Jaisalmer golden, Jodhpur blue, Jaipur pink and Udaipur white. The set turns those colours into something you walk through, touch and hear.",
    image: image("experience-rajasthan", "brief"),
    imageAlt: "Rajasthan cube set concept sketch",
    caption: "Second concept sketch: a 12 ft cube with a side for each city",
    label: "FIVE CITIES",
    chips: ["Bikaner · Red", "Jaisalmer · Golden", "Jodhpur · Blue", "Jaipur · Pink"],
    thenLabel: "AND",
    thenChip: "Udaipur · White",
  },
  how: {
    eyebrow: "Process",
    title: "Three concepts on the way to a bioscope",
    note: "I researched colour perception and the cultural colours of each city, then took the set through three concepts, modelling in 3ds Max and building the experience in Unity.",
    steps: [
      { title: "Research", body: "Colour perception, colour in space, and what each city’s colour means." },
      { title: "Floating cubes", body: "A blackout space with an LED panel. Touch a floating cube to teleport to its city." },
      { title: "The cube set", body: "Inspired by the Kavad story box: a 12 ft cube with a side for each city." },
      { title: "The bioscope", body: "The final concept: a bioscope that opens up when triggered and tells Rajasthan’s stories." },
    ],
    image: image("experience-rajasthan", "how-it-works"),
    imageAlt: "Three Rajasthan VR set concepts in Unity",
    caption: "First concept, second concept and the final bioscope set in Unity",
    cards: [
      { label: "", title: "Kavad", body: "Rajasthan’s painted wooden story box, a moving shrine of stories, inspired the cube set." },
      { label: "", title: "Bioscope", body: "The street peep-show box inspired the final set: look through the lens to see a story." },
      { label: "", title: "Final concept", body: "The set was modelled in 3ds Max and made interactive in Unity." },
    ],
  },
  prototype: {
    eyebrow: "Final concept",
    title: "Look through the lens, walk into the city",
    note: "The set opens up when a visitor triggers it. Looking through the lens narrates a story, and walking through a coloured LED panel teleports them to that city.",
    image: image("experience-rajasthan", "prototype"),
    imageAlt: "Five Rajasthan city worlds in the final VR concept",
    caption: "The five city worlds: Jaipur, Jodhpur, Jaisalmer, Udaipur and Bikaner",
    cards: [
      { label: "LOOK", title: "A story through the lens", body: "Peering into the bioscope plays a story of Rajasthan." },
      { label: "WALK", title: "Teleport by colour", body: "Each coloured LED panel leads to its city." },
      { label: "ARRIVE", title: "Five city worlds", body: "Jaipur’s stepwell forms, Jodhpur’s blue lanes, Jaisalmer’s dunes, Udaipur’s lake and Bikaner’s shrine." },
    ],
  },
  closing: "Experience Rajasthan: an academic exploration for Rajasthan Tourism, for my Master’s in Immersive Media Design at MIT Institute of Design, 2019. I worked on it from concept through development.",
  previous: { href: "/projects/physiotraining", meta: "Previous · XR · Gesture-based training", title: "PhysioTrain", note: "Leap Motion physiotherapy training in Unity", image: "/case/physiotraining/hero.png" },
  next: { href: "/projects/broken-mile", meta: "Next · XR · VR training", title: "The Broken Mile", note: "VR Awards finalist, live on Meta Quest", image: "/images/millennium/hook-squirrel-chew.jpg" },
};

const SMART_DOOR: PhysicalCaseConfig = {
  id: "smart-door-locking-system",
  title: "Unlock your door with a tilt",
  meta: "Product Design · Tangible computing",
  year: "2019",
  description:
    "A smart door locking system you control from your phone. Tilt it in a pattern you remember, and a servo behind the door, driven by an Arduino over Bluetooth, locks or unlocks it.",
  role: "Concept, app, hardware and working prototype",
  roleNote: "Arduino UNO, HC-05 Bluetooth, servo motor and MIT App Inventor",
  cta: "See it unlock",
  accent: "#ffab4d",
  accentText: "#c46810",
  paper: "#f4f5f4",
  ink: "#1b1a33",
  heroBg: "#282854",
  factsBg: "#1a1a3c",
  darkBand: "#247a50",
  darkCard: "#308e60",
  heroText: "#f1f0fa",
  heroMuted: "#e1e4f0",
  factMuted: "#a5a7cd",
  darkMuted: "#d2ecdc",
  heroImage: image("smart-door", "hero"),
  heroImageAlt: "Smart door locking system illustration",
  heroTop: 80,
  imageSizes: {
    hero: { width: 600, height: 450 },
    brief: { width: 460, height: 400 },
    how: { width: 1036, height: 360 },
    prototype: { width: 1036, height: 496 },
  },
  facts: [
    { label: "AUDIENCE", value: "Everyday home users", note: "No more key-related problems", icon: icon("smart-door", "audience") },
    { label: "HARDWARE", value: "Arduino UNO + HC-05", note: "Servo motor behind the door", icon: icon("smart-door", "hardware") },
    { label: "BUILD", value: "Working prototype", note: "A model house with a real lock", icon: icon("smart-door", "build") },
    { label: "SOFTWARE", value: "MIT App Inventor", note: "Arduino IDE for the lock logic", icon: icon("smart-door", "software") },
  ],
  brief: {
    eyebrow: "The problem",
    title: "Broken, missing or locked inside: keys let us down",
    cardLead: "Design a smart door locking app for your smartphone, using physical sensors interfaced through Arduino.",
    cardBody: "Keys break, go missing and get left on the wrong side of the door. A personalised app that unlocks with an easy-to-remember tilt pattern takes the key out of the picture.",
    image: image("smart-door", "brief"),
    imageAlt: "Smart door tilt pattern interface",
    caption: "The tilt pattern: tilt the phone left or right, then tap Operate",
    label: "ESSENTIAL",
    chips: ["User friendly", "Secured", "Communicative", "Reliable"],
    thenLabel: "DESIRED",
    thenChip: "Portable · Easy recognition · Encryption",
  },
  how: {
    eyebrow: "How it works",
    title: "A tilt becomes a turn of the lock",
    note: "A tangible user interface lets people interact with digital information through the physical world. Here, the way you tilt your phone is the key.",
    steps: [
      { title: "Tilt the phone", body: "In the app, tilt the phone in your set pattern and tap Operate." },
      { title: "Sent over Bluetooth", body: "The app sends the tilt reading to the HC-05 module by the door." },
      { title: "Arduino checks it", body: "The UNO compares the value with two ranges coded in the Arduino IDE." },
      { title: "The servo turns", body: "In range, the servo behind the door rotates 90° to lock or unlock it." },
    ],
    image: image("smart-door", "how-it-works"),
    imageAlt: "Smart door locking system circuit diagram and wiring",
    caption: "The circuit diagram, and the real wiring behind the prototype’s door",
    cards: [
      { label: "", title: "Arduino UNO", body: "Computes the data received over Bluetooth and drives the servo motor." },
      { label: "", title: "HC-05 Bluetooth", body: "The wireless link that sends and receives data between the phone and the board." },
      { label: "", title: "Servo motor", body: "A rotary actuator that turns precisely to 90° to move the lock." },
    ],
  },
  prototype: {
    eyebrow: "Working prototype",
    title: "A model house with a door that answers to your phone",
    note: "The prototype is a model house with the servo, Arduino and Bluetooth module behind its door, unlocked from a phone app built in MIT App Inventor.",
    image: image("smart-door", "prototype"),
    imageAlt: "Smart door working model house prototype",
    caption: "Opening the app, tilting the phone and unlocking the door: “Welcome Home”",
    cards: [
      { label: "BUILD", title: "A model house", body: "A card house with the circuit and servo hidden inside, behind the door." },
      { label: "INPUT", title: "The Welcome Home app", body: "Built in MIT App Inventor, with an Operate button and a live tilt reading." },
      { label: "OUTPUT", title: "Lock and unlock", body: "The servo turns 90° from its first point to move the lock." },
    ],
  },
  closing: "Smart Door Locking System: a tangible computing project built with Arduino UNO, an HC-05 Bluetooth module, a servo motor and an app made in MIT App Inventor.",
  previous: { href: "/projects/experience-rajasthan", meta: "Previous · XR · VR set design", title: "Experience Rajasthan", note: "VR set concept for Rajasthan Tourism", image: "/case/experience-rajasthan/hero.png" },
  next: { href: "/projects/broken-mile", meta: "Next · XR · VR training", title: "The Broken Mile", note: "VR Awards finalist, live on Meta Quest", image: "/images/millennium/hook-squirrel-chew.jpg" },
};

export const PHYSICAL_CASES: Record<string, PhysicalCaseConfig> = {
  [SWAP.id]: SWAP,
  [PHYSIO.id]: PHYSIO,
  [RAJASTHAN.id]: RAJASTHAN,
  [SMART_DOOR.id]: SMART_DOOR,
};

function McpNav() {
  return (
    <header className="mcp-nav">
      <div className="mcp-shell mcp-nav__inner">
        <Link href="/" className="mcp-nav__name">Neha Mayacharya</Link>
        <nav className="mcp-nav__links" aria-label="Primary">
          <Link href="/projects" className="mcp-nav__current">Work</Link>
          <Link href="/about">About</Link>
          <a href="/resume.pdf" target="_blank" rel="noreferrer">Résumé (PDF)</a>
          <a href="#contact" className="mcp-nav__contact">Contact</a>
        </nav>
        <a href="#contact" className="mcp-nav__mobile-contact">Contact</a>
      </div>
    </header>
  );
}

function SectionHeading({
  eyebrow,
  title,
  note,
  dark = false,
  config,
}: {
  eyebrow: string;
  title: string;
  note?: string;
  dark?: boolean;
  config: PhysicalCaseConfig;
}) {
  return (
    <div className={`mcp-section-head ${dark ? "mcp-section-head--dark" : ""}`}>
      <div>
        <div className="mcp-eyebrow-row">
          <span className="mcp-accent-bar" style={{ backgroundColor: config.accent }} />
          <span>{eyebrow}</span>
        </div>
        <h2>{title}</h2>
      </div>
      {note ? <p>{note}</p> : null}
    </div>
  );
}

function PhysicalCaseStudy({ config }: { config: PhysicalCaseConfig }) {
  const vars = {
    "--mcp-paper": config.paper,
    "--mcp-ink": config.ink,
    "--mcp-accent": config.accent,
    "--mcp-accent-text": config.accentText,
    "--mcp-hero": config.heroBg,
    "--mcp-facts": config.factsBg,
    "--mcp-band": config.darkBand,
    "--mcp-card-dark": config.darkCard,
    "--mcp-hero-text": config.heroText,
    "--mcp-hero-muted": config.heroMuted,
    "--mcp-fact-muted": config.factMuted,
    "--mcp-dark-muted": config.darkMuted,
  } as React.CSSProperties;

  return (
    <main className="mcp-case" style={vars}>
      <McpNav />
      <section className="mcp-hero">
        {config.video ? (
          <>
            <video
              className="mcp-hero__bg-video"
              src={config.video}
              poster={config.heroImage}
              muted
              loop
              playsInline
              autoPlay
              preload="metadata"
              aria-hidden
            />
            <div className="mcp-hero__scrim" aria-hidden />
          </>
        ) : null}
        <div className="mcp-shell mcp-hero__inner">
          <div className="mcp-hero__copy">
            <div className="mcp-hero__title">
              <p className="mcp-hero__meta">{config.meta}</p>
              <h1>{config.title}</h1>
              <p className="mcp-hero__description">{config.description}</p>
            </div>
            <div className="mcp-role">
              <p>{config.role}</p>
              <p>{config.roleNote}</p>
            </div>
            <a className="mcp-button" href="#prototype">{config.cta}</a>
          </div>
          <img
            className="mcp-hero__image"
            src={config.heroImage}
            alt={config.heroImageAlt}
            style={{
              "--mcp-hero-top": `${config.heroTop}px`,
              "--mcp-hero-width": `${config.imageSizes.hero.width}px`,
              "--mcp-hero-height": `${config.imageSizes.hero.height}px`,
              "--mcp-hero-ratio": `${config.imageSizes.hero.width} / ${config.imageSizes.hero.height}`,
            } as React.CSSProperties}
          />
        </div>
      </section>

      <section className="mcp-facts">
        <div className="mcp-shell mcp-facts__grid">
          {config.facts.map((fact) => (
            <div className="mcp-fact" key={fact.label}>
              <img src={fact.icon} alt="" />
              <div>
                <p>{fact.label}</p>
                <strong>{fact.value}</strong>
                <span>{fact.note}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mcp-section mcp-brief">
        <div className="mcp-shell">
          <SectionHeading eyebrow={config.brief.eyebrow} title={config.brief.title} config={config} />
          <div className="mcp-brief__grid">
            <article className="mcp-brief-card">
              <p className="mcp-card-label">DESIGN BRIEF</p>
              <h3>{config.brief.cardLead}</h3>
              <p>{config.brief.cardBody}</p>
            </article>
            <figure className="mcp-image-figure">
              <img
                src={config.brief.image}
                alt={config.brief.imageAlt}
                style={{
                  "--mcp-brief-height": `${config.imageSizes.brief.height}px`,
                  "--mcp-brief-ratio": `${config.imageSizes.brief.width} / ${config.imageSizes.brief.height}`,
                } as React.CSSProperties}
              />
              <figcaption>{config.brief.caption}</figcaption>
            </figure>
          </div>
          <div className="mcp-chip-row">
            <span className="mcp-chip-label">{config.brief.label}</span>
            {config.brief.chips.map((chip) => <span className="mcp-chip" key={chip}>{chip}</span>)}
            <span className="mcp-chip-label mcp-chip-label--then">{config.brief.thenLabel}</span>
            <span className="mcp-chip mcp-chip--outline">{config.brief.thenChip}</span>
          </div>
        </div>
      </section>

      <section className="mcp-section mcp-how">
        <div className="mcp-shell">
          <SectionHeading eyebrow={config.how.eyebrow} title={config.how.title} note={config.how.note} config={config} />
          <div className="mcp-steps">
            {config.how.steps.map((step, index) => (
              <article className="mcp-step" key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
          <figure className="mcp-wide-figure">
            <img
              src={config.how.image}
              alt={config.how.imageAlt}
              style={{
                "--mcp-how-height": `${config.imageSizes.how.height}px`,
                "--mcp-how-ratio": `${config.imageSizes.how.width} / ${config.imageSizes.how.height}`,
              } as React.CSSProperties}
            />
            <figcaption>{config.how.caption}</figcaption>
          </figure>
          <div className="mcp-note-grid">
            {config.how.cards.map((card) => (
              <article className="mcp-note-card" key={card.title}>
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mcp-prototype" id="prototype">
        <div className="mcp-shell">
          <SectionHeading eyebrow={config.prototype.eyebrow} title={config.prototype.title} note={config.prototype.note} dark config={config} />
          <figure className="mcp-wide-figure mcp-wide-figure--dark">
            <img
              src={config.prototype.image}
              alt={config.prototype.imageAlt}
              style={{
                "--mcp-prototype-height": `${config.imageSizes.prototype.height}px`,
                "--mcp-prototype-ratio": `${config.imageSizes.prototype.width} / ${config.imageSizes.prototype.height}`,
              } as React.CSSProperties}
            />
            <figcaption>{config.prototype.caption}</figcaption>
          </figure>
          {config.video ? (
            <div className="mcp-video-wrap">
              <CaseVideo
                src={config.video}
                poster={config.prototype.image}
                label={`${config.title} prototype`}
                videoClassName="max-h-[620px] w-full object-contain"
              />
            </div>
          ) : null}
          <div className="mcp-note-grid mcp-note-grid--dark">
            {config.prototype.cards.map((card) => (
              <article className="mcp-note-card" key={card.title}>
                {card.label ? <p className="mcp-card-label">{card.label}</p> : null}
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <p className="mcp-closing mcp-shell">{config.closing}</p>

      <section className="mcp-more mcp-shell">
        <div className="mcp-more__top">
          <span>MORE PROJECTS</span>
          <Link href="/projects">All work</Link>
        </div>
        <div className="mcp-more__cards">
          {[config.previous, config.next].map((project) => (
            <Link href={project.href} className="mcp-more-card" key={project.title}>
              <img src={project.image} alt="" />
              <span>
                <small>{project.meta}</small>
                <strong>{project.title}</strong>
                <em>{project.note}</em>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <footer className="mcp-footer" id="contact">
        <div className="mcp-shell mcp-footer__inner">
          <div>
            <strong>Let’s talk.</strong>
            <a href="mailto:nmayacharya@gmail.com">nmayacharya@gmail.com</a>
          </div>
          <nav aria-label="Footer">
            <a href="https://www.linkedin.com/in/neha-mayacharya-4b293789/" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://behance.net/nehamayacharya" target="_blank" rel="noreferrer">Behance</a>
            <a href="/resume.pdf" target="_blank" rel="noreferrer">Résumé (PDF)</a>
          </nav>
        </div>
      </footer>
    </main>
  );
}

export default PhysicalCaseStudy;
