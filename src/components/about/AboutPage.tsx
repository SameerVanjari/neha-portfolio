"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CSSProperties } from "react";
import data from "@/data/portfolio.json";
import Header from "@/components/home/Header";
import Footer from "@/components/home/Footer";
import { useMotionPref } from "@/components/motion/reveal";

type HighlightId = "systems" | "years" | "products" | "sectors" | "ai" | "xr" | "retail" | "degree";
type FilterId = "all" | "product" | "ux" | "xr" | "ai";

const HIGHLIGHTS: Record<HighlightId, { label: string; title: string; body: string }> = {
  systems: {
    label: "From the paragraph",
    title: "Intelligent systems and spatial computing",
    body: "The thread running through Neha's work: make complex systems legible, useful, and human to use.",
  },
  years: {
    label: "From the paragraph",
    title: "2019 -> today",
    body: "Six years moving between product design, immersive experiences, research, and emerging technology.",
  },
  products: {
    label: "From the paragraph",
    title: "20+ digital products",
    body: "Products shipped across dashboards, education tools, conversational interfaces, and spatial experiences.",
  },
  sectors: {
    label: "From the paragraph",
    title: "Healthcare, enterprise, and education",
    body: "Domains where clarity matters: from VR therapy and STEM learning to financial and enterprise workflows.",
  },
  ai: {
    label: "From the paragraph",
    title: "AI-driven dashboards and conversational interfaces",
    body: "Designing the states, language, and feedback loops that make machine intelligence feel understandable.",
  },
  xr: {
    label: "From the paragraph",
    title: "Immersive VR therapy programs",
    body: "Spatial experiences that use depth, presence, and interaction to support learning and care.",
  },
  retail: {
    label: "From the paragraph",
    title: "Luxury metaverse retail",
    body: "Blending brand worlds, 3D interaction, and practical navigation into experiences people can enter.",
  },
  degree: {
    label: "From the paragraph",
    title: "Master of Science in Artificial Intelligence (GPA 4.0)",
    body: "Formal study that sharpened the bridge between design craft, machine intelligence, and responsible product thinking.",
  },
};

const HIGHLIGHT_ORDER: HighlightId[] = ["systems", "years", "products", "sectors", "ai", "xr", "retail", "degree"];

const STATS = [
  ["20+", "Products shipped end-to-end"],
  ["40%", "Lift in learning retention (XR)"],
  ["35%", "Gain in student comprehension (VR STEM)"],
  ["4.0", "GPA, Master of Science in AI (2024-26)"],
] as const;

const PHOTOS = [
  { src: "/product-design.jpeg", alt: "Neha shaping a product design model in her studio", caption: "Shaping a product design" },
  { src: "/ux-design.jpeg", alt: "Neha sketching a product experience in the studio", caption: "Mapping the user experience" },
  { src: "/xr-design.jpeg", alt: "Neha exploring an immersive experience in the studio", caption: "Exploring spatial interaction" },
  { src: "/profile/neha-smile.webp", alt: "Neha smiling outdoors", caption: "Always curious, usually outside" },
];

const GALLERY_IMAGES = [
  { src: "/about-gallery/seekers-01.jpeg", alt: "Neha speaking at the Seekers innovation event", caption: "Seekers · talk", event: "Seekers innovation event" },
  { src: "/about-gallery/seekers-02.jpeg", alt: "Neha presenting at the Seekers innovation event", caption: "Seekers · stage", event: "Seekers innovation event" },
  { src: "/about-gallery/mit-studio-01.jpeg", alt: "A group gathered at a design session", caption: "MIT design session · group", event: "MIT design session" },
  { src: "/about-gallery/mit-studio-02.jpeg", alt: "A collaborative design session in progress", caption: "MIT design session · working", event: "MIT design session" },
  { src: "/about-gallery/spatial-01.jpeg", alt: "An immersive spatial computing presentation", caption: "I.SPATIAL · presentation", event: "I.SPATIAL" },
  { src: "/about-gallery/spatial-02.jpeg", alt: "A group at the I.SPATIAL event", caption: "I.SPATIAL · people", event: "I.SPATIAL" },
  { src: "/about-gallery/community-01.jpeg", alt: "A community group outdoors", caption: "Community · outside", event: "Community gathering" },
  { src: "/about-gallery/community-02.jpeg", alt: "A community event group photo", caption: "Community · together", event: "Community gathering" },
  { src: "/about-gallery/creative-01.jpeg", alt: "A portrait study from Neha's creative archive", caption: "Creative practice · portrait", event: "Creative practice" },
  { src: "/about-gallery/creative-02.jpeg", alt: "A collection of creative notes and references", caption: "Creative practice · notes", event: "Creative practice" },
  { src: "/about-gallery/teaching-01.jpeg", alt: "Neha presenting to a classroom", caption: "Teaching · presenting", event: "Teaching session" },
  { src: "/about-gallery/teaching-02.jpeg", alt: "An audience during a teaching session", caption: "Teaching · audience", event: "Teaching session" },
  { src: "/about-gallery/immersive-01.jpeg", alt: "A group at an immersive technology event", caption: "Immersive event · group", event: "Immersive event" },
  { src: "/about-gallery/immersive-02.jpeg", alt: "A group gathered around an immersive display", caption: "Immersive event · display", event: "Immersive event" },
] as const;

const EXPERTISE = [
  {
    title: "Product & Systems",
    orb: "/clay/product-256.webp",
    skills: ["Competitive Analysis", "Stakeholder Collaboration", "Agile & Kanban", "Rapid Prototyping", "Cross-functional Collaboration", "User Stories", "Consumer Insights", "Design Systems", "Component Libraries", "Interaction Design Patterns", "UI Style Guides", "WCAG Compliance"],
  },
  {
    title: "UX Design & Research",
    orb: "/clay/ux-256.webp",
    skills: ["Design Thinking", "Problem Framing", "Heuristic Evaluations", "Usability Testing", "A/B Testing", "Semi-Structured Interviews", "Affinity Mapping", "User Journeys", "Persona Development", "Wireframing", "Storyboarding"],
  },
  {
    title: "Immersive & Spatial",
    orb: "/clay/xr-256.webp",
    skills: ["VR / AR / MR Experience Design", "Spatial Interaction Design", "Multimodal Interfaces", "Voice · Gesture · Gaze · Haptics", "3D Storytelling", "3D Visualization", "Micro-interactions", "Animation Design"],
  },
  {
    title: "AI & Emerging Tech",
    orb: "/clay/ai-256.webp",
    skills: ["Conversational AI", "Dialogue Flow Design", "Intent Recognition", "NLP-driven UX", "Designing for Generative AI", "LLM Integration", "Agentic Workflows", "Prompt Design", "Information Architecture for AI", "Human-in-the-loop Design"],
  },
] as const;

const PROCESS = [
  ["Discover", "Explore needs, opportunities and hidden insights.", "/process/discover.png"],
  ["Define", "Synthesize, focus and set a clear problem space.", "/process/define.png"],
  ["Envision", "Imagine possibilities, shape experiences and explore solutions.", "/process/envision.png"],
  ["Prototype", "Bring ideas to life, test, iterate and refine.", "/process/prototype.png"],
  ["Ship & learn", "Launch, measure, learn and grow together.", "/process/ship.png"],
] as const;

const EXPERIENCE_LENS_IMAGES = [
  "/figma/icons/experience-ai.png",
  "/figma/icons/experience-xr.png",
  "/figma/icons/experience-ux.png",
  "/figma/icons/experience-xr.png",
  "/figma/icons/experience-xr.png",
  "/figma/icons/experience-product.png",
] as const;

const TOOL_GROUPS: { id: string; title: string; orb: string; filter: Exclude<FilterId, "all">; tools: string[] }[] = [
  { id: "make", title: "Make", orb: "/clay/product-256.webp", filter: "product", tools: ["Rhino", "ZBrush", "Maya", "3ds Max", "Blender", "Vectary 3D", "Arduino UNO"] },
  { id: "test", title: "Design & test", orb: "/clay/ux-256.webp", filter: "ux", tools: ["Figma", "FigJam", "Framer", "Principle", "Adobe XD", "Sketch", "Maze", "Miro", "Photoshop", "Illustrator", "After Effects", "Premiere Pro", "Audition"] },
  { id: "worlds", title: "Build worlds", orb: "/clay/xr-256.webp", filter: "xr", tools: ["Unity 3D", "Unreal Engine", "8th Wall", "Vuforia", "Reality Composer", "Spark AR", "ShapesXR", "Gravity Sketch", "Tilt Brush", "Masterpiece VR", "Spline", "Meshy"] },
  { id: "intelligence", title: "Build intelligence", orb: "/clay/ai-256.webp", filter: "ai", tools: ["Python", "C# (Unity)", "C++ (Unreal)", "JavaScript", "React", "CSS", "LangChain", "Claude API", "Azure AI", "Cursor", "Lovable", "TextBlob"] },
] as const;

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "product", label: "Product" },
  { id: "ux", label: "UX" },
  { id: "xr", label: "XR" },
  { id: "ai", label: "AI" },
];

const FILTER_ORBS: Partial<Record<FilterId, string>> = {
  product: "/clay/product-256.webp",
  ux: "/clay/ux-256.webp",
  xr: "/clay/xr-256.webp",
  ai: "/clay/ai-256.webp",
};

const TOOL_MARKS: Record<string, string> = {
  Rhino: "Rh",
  ZBrush: "Zb",
  Maya: "My",
  "3ds Max": "3d",
  Blender: "Bl",
  "Vectary 3D": "Vc",
  "Arduino UNO": "Ar",
  Figma: "Fi",
  FigJam: "Fj",
  Framer: "Fr",
  Principle: "Pr",
  "Adobe XD": "Xd",
  Sketch: "Sk",
  Maze: "Mz",
  Miro: "Mi",
  Photoshop: "Ps",
  Illustrator: "Il",
  "After Effects": "Ae",
  "Premiere Pro": "Pp",
  Audition: "Au",
  "Unity 3D": "Un",
  "Unreal Engine": "Ue",
  "8th Wall": "8w",
  Vuforia: "Vf",
  "Reality Composer": "Rc",
  "Spark AR": "Sa",
  ShapesXR: "Sx",
  "Gravity Sketch": "Gs",
  "Tilt Brush": "Tb",
  "Masterpiece VR": "Mv",
  Spline: "Sp",
  Meshy: "Me",
  Python: "Py",
  "C# (Unity)": "C#",
  "C++ (Unreal)": "C+",
  JavaScript: "Js",
  React: "Re",
  CSS: "Cs",
  LangChain: "Lc",
  "Claude API": "Cl",
  "Azure AI": "Az",
  Cursor: "Cu",
  Lovable: "Lv",
  TextBlob: "Tx",
};

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="about-section-heading">
      <p className="about-eyebrow">{eyebrow}</p>
      <h2>{title}</h2>
    </div>
  );
}

function HighlightedBio({ selected, onSelect }: { selected: HighlightId; onSelect: (id: HighlightId) => void }) {
  const phrase = (id: HighlightId, children: string) => (
    <button type="button" className={selected === id ? "about-highlight about-highlight-active" : "about-highlight"} onClick={() => onSelect(id)}>
      {children}
    </button>
  );

  return (
    <p className="about-intro-copy">
      I design experiences at the intersection of {phrase("systems", "intelligent systems and spatial computing")}, intuitive, empathetic, and technically grounded. {phrase("years", "Over five years")}, I&apos;ve delivered {phrase("products", "20+ digital products")} across {phrase("sectors", "healthcare, enterprise, and education")}: it runs from {phrase("ai", "AI-driven dashboards and conversational interfaces")} to {phrase("xr", "immersive VR therapy programs")} and {phrase("retail", "luxury metaverse retail")}. I move fluidly between 2D UX and 3D interaction design, between research insight and shipped product. I hold a {phrase("degree", "Master of Science in Artificial Intelligence (GPA 4.0)")}, where I sharpened the bridge between design craft and machine intelligence.
    </p>
  );
}

function DetailPanel({ selected, onSelect }: { selected: HighlightId; onSelect: (id: HighlightId) => void }) {
  const detail = HIGHLIGHTS[selected];
  return (
    <aside className="about-detail-panel" aria-live="polite">
      <div className="about-panel-label"><span />{detail.label}</div>
      <h2>{detail.title}</h2>
      <p>{detail.body}</p>
      <div className="about-panel-index">
        {HIGHLIGHT_ORDER.map((id, index) => (
          <button type="button" key={id} className={selected === id ? "is-selected" : ""} onClick={() => onSelect(id)}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{HIGHLIGHTS[id].title}</strong>
            <em>{"->"}</em>
          </button>
        ))}
      </div>
    </aside>
  );
}

function Stats() {
  return (
    <section className="about-stats about-container" aria-label="Selected results">
      {STATS.map(([value, label]) => (
        <article className="about-stat" key={value}>
          <strong>{value}</strong>
          <span>{label}</span>
        </article>
      ))}
    </section>
  );
}

function PhotoStrip() {
  return (
    <section className="about-section about-container">
      <SectionHeading eyebrow="Behind the work" title="Where the work happens" />
      <div className="about-photo-grid">
        {PHOTOS.map((photo) => (
          <figure key={photo.src} className="about-photo-card">
            <div className="about-photo-frame"><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 720px) 82vw, 25vw" /></div>
            <figcaption>{photo.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function FilmstripCanvas({ reduce }: { reduce: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const pausedRef = useRef(false);
  const speedControlRef = useRef<(speed: number) => void>(() => undefined);

  const resumeFilmstrip = useCallback(() => {
    pausedRef.current = false;
    speedControlRef.current(reduce ? 0 : 1.2);
    setSelectedIndex(null);
  }, [reduce]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") resumeFilmstrip();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [resumeFilmstrip, selectedIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: "240px" },
    );
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !visible) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const images = GALLERY_IMAGES.map((item) => {
      const image = new window.Image();
      image.src = item.src;
      return image;
    });
    let raf = 0;
    let frame = 0;
    let autoOffset = 0;
    let speed = reduce ? 0 : 1.2;
    let targetSpeed = reduce ? 0 : 1.2;
    const hitTargets: Array<{ index: number; x: number; y: number; radius: number }> = [];
    speedControlRef.current = (nextSpeed) => {
      targetSpeed = nextSpeed;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const onEnter = () => {
      if (!reduce && !pausedRef.current) targetSpeed = 0.6;
    };
    const reset = () => {
      if (!reduce && !pausedRef.current) targetSpeed = 1.2;
    };
    const onClick = (event: MouseEvent) => {
      if (reduce) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const target = [...hitTargets].reverse().find((item) => Math.hypot(item.x - x, item.y - y) < item.radius);
      if (target) {
        pausedRef.current = true;
        targetSpeed = 0;
        setSelectedIndex(target.index);
      }
    };
    canvas.addEventListener("pointerenter", onEnter);
    canvas.addEventListener("pointerleave", reset);
    canvas.addEventListener("click", onClick);

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      context.clearRect(0, 0, width, height);
      const cardWidth = Math.min(290, width * 0.28);
      const imageHeight = cardWidth * 0.7;
      const captionHeight = 42;
      const cardHeight = imageHeight + captionHeight;
      const spacing = cardWidth * 0.72;
      const cycle = images.length * spacing;
      speed += (targetSpeed - speed) * (reduce ? 1 : 0.08);
      if (!reduce) autoOffset = (autoOffset + speed) % cycle;
      const time = reduce ? 0 : frame * 0.012;
      const center = (images.length - 1) / 2;
      hitTargets.length = 0;

      images.forEach((image, index) => {
        const relative = index - center;
        if (!image.complete) return;
        const baseX = width / 2 + relative * spacing + autoOffset;
        for (let copy = -2; copy <= 2; copy += 1) {
          const lane = relative + copy * images.length;
          const x = baseX + copy * cycle;
          if (x < -cardWidth || x > width + cardWidth) continue;
          const wave = Math.sin(lane * 0.72 + time) * Math.min(56, height * 0.12);
          const depth = Math.cos(lane * 0.48 + time) * 0.12;
          const scale = 1 - Math.min(Math.abs(lane) * 0.055, 0.28);
          const rotation = lane * -0.035 + Math.cos(lane * 0.5 + time) * 0.035;
          const y = height / 2 + wave;
          context.save();
          context.translate(x, y);
          context.rotate(rotation);
          context.scale(scale, scale * (1 + depth * 0.18));
          context.shadowColor = "rgba(0, 0, 0, 0.28)";
          context.shadowBlur = 22;
          context.shadowOffsetY = 14;
          context.fillStyle = "#f4f0e7";
          context.fillRect(-cardWidth / 2 - 8, -cardHeight / 2 - 8, cardWidth + 16, cardHeight + 16);
          context.shadowColor = "transparent";
          context.drawImage(image, -cardWidth / 2, -cardHeight / 2, cardWidth, imageHeight);
          context.textAlign = "center";
          context.textBaseline = "alphabetic";
          context.fillStyle = "#6f5c46";
          context.font = "600 9px 'Instrument Sans', sans-serif";
          context.fillText(GALLERY_IMAGES[index].event.toUpperCase(), 0, -cardHeight / 2 + imageHeight + 17, cardWidth - 18);
          context.fillStyle = "#30291f";
          context.font = "italic 15px Newsreader, serif";
          context.fillText(GALLERY_IMAGES[index].caption, 0, -cardHeight / 2 + imageHeight + 34, cardWidth - 18);
          context.restore();
          hitTargets.push({ index, x, y, radius: Math.max(cardWidth, cardHeight) * scale * 0.58 });
        }
      });

      frame += 1;
      if (!reduce) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      speedControlRef.current = () => undefined;
      canvas.removeEventListener("pointerenter", onEnter);
      canvas.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("click", onClick);
    };
  }, [reduce, visible]);

  const selectedImage = selectedIndex === null ? null : GALLERY_IMAGES[selectedIndex];

  return (
    <>
      <canvas
        ref={canvasRef}
        className="about-filmstrip-canvas"
        role="button"
        tabIndex={0}
        aria-label="Perspective ribbon filmstrip. Click an image to enlarge it."
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            pausedRef.current = true;
            speedControlRef.current(0);
            setSelectedIndex(Math.floor(GALLERY_IMAGES.length / 2));
          }
        }}
      />
      {selectedImage && typeof document !== "undefined" && createPortal(
        <div className="about-filmstrip-lightbox" role="dialog" aria-modal="true" aria-label={selectedImage.caption} onClick={resumeFilmstrip}>
          <div className="about-filmstrip-lightbox-stage" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="about-filmstrip-lightbox-close" onClick={resumeFilmstrip} aria-label="Close image">×</button>
            <div className="about-filmstrip-lightbox-photo">
              <Image src={selectedImage.src} alt={selectedImage.alt} fill sizes="min(88vw, 1060px)" />
            </div>
            <div className="about-filmstrip-lightbox-caption">
              <span>{selectedImage.event}</span>
              <strong>{selectedImage.caption}</strong>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

function AboutGallery() {
  const reduce = useMotionPref();

  return (
    <section className="about-gallery-section about-container" aria-labelledby="gallery-title">
      <div className="about-gallery-heading">
        <div>
          <p className="about-eyebrow">Outside the interface</p>
          <h2 id="gallery-title">A life made of details</h2>
          <p>Studies, places, and small rituals that keep the work curious.</p>
        </div>
      </div>
      <div className="about-gallery-view about-gallery-view-filmstrip">
        <FilmstripCanvas reduce={reduce} />
      </div>
    </section>
  );
}

function Expertise() {
  return (
    <section className="about-section about-container">
      <SectionHeading eyebrow="Expertise" title="Four lenses, one practice" />
      <div className="about-expertise-grid">
        {EXPERTISE.map((group) => (
          <article className="about-expertise-card" key={group.title}>
            <div className="about-card-heading"><Image src={group.orb} alt="" width={34} height={34} /><h3>{group.title}</h3></div>
            <div className="about-skill-chips">{group.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProcessImage({ src, alt, index, reduce }: { src: string; alt: string; index: number; reduce: boolean }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  const reset = () => {
    const element = imageRef.current;
    if (!element) return;
    element.dataset.hovered = "false";
    element.style.transform = "translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1)";
    element.style.setProperty("--process-x", "0px");
    element.style.setProperty("--process-y", "0px");
    element.style.setProperty("--process-rotate-x", "0deg");
    element.style.setProperty("--process-rotate-y", "0deg");
  };

  return (
    <div
      ref={frameRef}
      className="about-process-image"
      onPointerEnter={(event) => {
        if (reduce || event.pointerType === "touch") return;
        const element = imageRef.current;
        element?.setAttribute("data-hovered", "true");
        if (element) element.style.transform = "translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg) scale(1.06)";
      }}
      onPointerMove={(event) => {
        if (reduce || event.pointerType === "touch") return;
        const element = imageRef.current;
        if (!element) return;
        const bounds = frameRef.current?.getBoundingClientRect();
        if (!bounds) return;
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        element.style.transform = `translate3d(${(x * 12).toFixed(2)}px, ${(y * 10).toFixed(2)}px, 0) rotateX(${(y * -10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) scale(1.06)`;
        element.style.setProperty("--process-x", `${(x * 12).toFixed(2)}px`);
        element.style.setProperty("--process-y", `${(y * 10).toFixed(2)}px`);
        element.style.setProperty("--process-rotate-x", `${(y * -10).toFixed(2)}deg`);
        element.style.setProperty("--process-rotate-y", `${(x * 12).toFixed(2)}deg`);
      }}
      onPointerLeave={reset}
    >
      <div className={`about-process-image-wobble about-process-image-wobble-${index}`}>
        <div ref={imageRef} className={`about-process-image-media about-process-image-media-${index}`} data-hovered="false">
          <Image src={src} alt={alt} fill sizes="(max-width: 720px) 82vw, 18vw" />
        </div>
      </div>
    </div>
  );
}

function Process() {
  const reduce = useMotionPref();
  return (
    <section className="about-section about-container about-process-section">
      <SectionHeading eyebrow="How I work" title="One idea, built in five steps" />
      <div className="about-process-grid">
        <svg className="about-build-path" viewBox="0 0 1000 112" aria-hidden="true" preserveAspectRatio="none">
          <path d="M0 99 L250 75 L500 51 L750 27 L1000 3" />
        </svg>
        {PROCESS.map(([title, description, image], index) => (
          <article className="about-process-card" style={{ "--process-rise": `${index * 28}px` } as CSSProperties} key={title}>
            <ProcessImage src={image} alt={title} index={index} reduce={reduce} />
            <p className="about-step-number">0{index + 1}</p>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section className="about-section about-container about-experience-section">
      <SectionHeading eyebrow="Experience" title="Six years, four mediums" />
        <ol className="about-experience-list">
          {data.about.experience.map((job, index) => (
            <li key={`${job.where}-${job.when}`} className="about-experience-row">
            <span className="about-timeline-orb" aria-hidden>
              <Image
                src={EXPERIENCE_LENS_IMAGES[index]}
                alt=""
                fill
                sizes="36px"
              />
            </span>
            <time>{job.when}</time>
            <div>
              <h3>{job.what}</h3>
              <a href={job.url} target="_blank" rel="noreferrer">{job.where} <span aria-hidden>↗</span></a>
              <p>{job.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Education() {
  return (
    <section className="about-section about-container">
      <SectionHeading eyebrow="Education" title="Learning is part of the practice" />
      <div className="about-education-grid">
        {data.about.education.map((item) => (
          <article className="about-education-card" key={item.degree}>
            <span>{item.period}</span>
            <h3>{item.degree}</h3>
            <p>{item.school}</p>
            <strong>{item.detail}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}

function Toolkit() {
  const [filter, setFilter] = useState<FilterId>("all");
  const [activeTool, setActiveTool] = useState("Unity 3D");
  const groups = TOOL_GROUPS;
  const activeGroup = filter === "all"
    ? null
    : TOOL_GROUPS.find((group) => group.filter === filter)?.id ?? null;
  const selectTool = (tool: string, nextFilter: Exclude<FilterId, "all">) => {
    setActiveTool(tool);
    setFilter(nextFilter);
  };
  return (
    <section className="about-section about-container about-toolkit-section">
      <SectionHeading eyebrow="Toolkit" title="The elements of my practice" />
      <div className="about-toolkit-controls">
        <div className="about-filter-row" role="group" aria-label="Filter toolkit">
          {FILTERS.map((item) => <button type="button" key={item.id} className={filter === item.id ? "is-active" : ""} onClick={() => { setFilter(item.id); if (item.id !== "all") setActiveTool(TOOL_GROUPS.find((group) => group.filter === item.id)?.tools[0] ?? "Unity 3D"); }} aria-pressed={filter === item.id}>
            {item.id !== "all" && FILTER_ORBS[item.id] ? <Image src={FILTER_ORBS[item.id] as string} alt="" width={24} height={24} /> : null}
            {item.label}
          </button>)}
        </div>
      </div>
      <div className="about-toolkit-table">
        {groups.map((group) => (
            <article
              className={`about-tool-group about-tool-group-${group.id} ${
                filter === "all" || activeGroup === group.id ? "is-lifted" : ""
              }`}
              key={group.id}
            >
            <div className="about-tool-group-heading"><span className="about-tool-group-dot" /><h3>{group.title}</h3></div>
            <div className="about-tool-group-rule" />
            <div className="about-tool-grid">{group.tools.map((tool) => <button type="button" className={activeTool === tool ? "is-active" : ""} key={tool} onClick={() => selectTool(tool, group.filter)}><strong>{TOOL_MARKS[tool] ?? tool.slice(0, 2)}</strong><span>{tool}</span></button>)}</div>
          </article>
        ))}
      </div>
      <div className="about-supporting-tools"><div><span>Devices I design for</span><p><b>Meta Quest</b><b>HTC Vive</b><b>PICO</b><b>Microsoft HoloLens</b><b>Leap Motion</b></p></div><div><span>Research & collaboration</span><p><b>Google Analytics</b><b>Jira</b><b>Notion</b><b>Microsoft Office</b></p></div></div>
      <div className="about-tool-detail"><span className="about-tool-detail-mark">{TOOL_MARKS[activeTool] ?? "Un"}</span><div><span>{activeTool}</span><strong>{groups.find((group) => group.tools.includes(activeTool))?.title ?? "Build worlds"} · {filter === "all" ? "XR" : filter.toUpperCase()}</strong></div><div><span>Used in</span><strong><b>{"Project 1 ->"}</b><b>{"Project 2 ->"}</b><b>{"Project 3 ->"}</b></strong></div></div>
    </section>
  );
}

export default function AboutPage() {
  const [selected, setSelected] = useState<HighlightId>("years");
  return (
    <div className="about-page">
      <Header />
      <main>
        <section className="about-intro about-container">
          <div className="about-intro-main">
            <p className="about-eyebrow">About Neha</p>
            <h1>Perception,<br />built for people.</h1>
            <HighlightedBio selected={selected} onSelect={setSelected} />
            <div className="about-role-chips">{data.profile.roles.map((role) => <span key={role}>{role}</span>)}</div>
          </div>
          <div className="about-detail-column"><DetailPanel selected={selected} onSelect={setSelected} /></div>
        </section>
        <Stats />
        <PhotoStrip />
        <Expertise />
        <Process />
        <Experience />
        <Education />
        <Toolkit />
        <section className="about-work-bridge about-container"><h2>Now see how it comes together in the work.</h2><Link href="/projects">See the work <span aria-hidden>{"->"}</span></Link></section>
        <AboutGallery />
      </main>
      <Footer />
    </div>
  );
}
