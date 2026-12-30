"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import data from "@/data/portfolio.json";
import Header from "@/components/home/Header";
import Footer from "@/components/home/Footer";
import { LENSES } from "@/data/lenses";
import { projectsForTool } from "@/data/tool-projects";
import { useMotionPref } from "@/components/motion/reveal";
import SkillsGravity from "@/components/about/SkillsGravity";

type HighlightId = "years" | "products" | "ai" | "xr" | "retail" | "degree";
type FilterId = "all" | "product" | "ux" | "xr" | "ai";

type Highlight = {
  quote: string;
  title: string;
  rows: readonly (readonly [string, string])[];
  cta: string;
};

const HIGHLIGHTS: Record<HighlightId, Highlight> = {
  years: {
    quote: "6+ years",
    title: "2019 → today",
    rows: [
      ["2019 · Immertive", "VR for healthcare"],
      ["2019–20 · Inspirit VR", "VR STEM designer & developer, 35% comprehension lift"],
      ["2020–23 · Cemtrex", "Immersive experience designer for TD Bank, Richemont, Vicon"],
      ["2023–24 · CXR Agency", "Lead immersive designer for Millennium, TD WebAR, Kraken"],
      ["2024 · Chatoor.ai", "Product design consultant, fintech dashboards"],
      ["2024–26 · Study", "Master of Science in Artificial Intelligence"],
      ["Now", "VR and AI training design"],
    ],
    cta: "See full experience ↓",
  },
  products: {
    quote: "20+ digital products",
    title: "What shipped",
    rows: [
      ["TD Bank", "WebAR showcase, One Vanderbilt NYC"],
      ["Harvard MedTech", "VR therapy program"],
      ["IFSG", "Luxury metaverse retail"],
      ["Millennium", "Quest 2 field training, live on the Meta Quest Store"],
      ["HBO Max", "Charm City Kings AR filters"],
      ["VisaGenie", "GPT-4 visa assistant, 95% completion"],
    ],
    cta: "Browse the case studies →",
  },
  ai: {
    quote: "AI dashboards and conversational interfaces",
    title: "AI you can question",
    rows: [
      ["Clarity", "AI flags the risk, the loan officer decides"],
      ["VisaGenie", "GPT-4 visa assistant, 95% task completion"],
      ["Pausa", "An AI check-in companion that knows its limits"],
    ],
    cta: "Open Clarity →",
  },
  xr: {
    quote: "immersive VR worlds",
    title: "Worlds you step into",
    rows: [
      ["The Broken Mile", "VR field training, live on the Meta Quest Store"],
      ["Harvard MedTech", "Home-based VR therapy for chronic pain"],
      ["IFSG", "A virtual store for a luxury goods brand"],
    ],
    cta: "Open The Broken Mile →",
  },
  retail: {
    quote: "physical products",
    title: "Where it started",
    rows: [
      ["Emergency delivery aid", "Best Graduation Project award"],
      ["Interactive Learning Aid", "An Arduino prototype for ages 3–5"],
    ],
    cta: "Open Emergency Delivery Aid →",
  },
  degree: {
    quote: "Master of Science in Artificial Intelligence",
    title: "How the models work",
    rows: [
      ["When", "2024 to August 2026"],
      ["Paper", "“The Empathy Illusion,” on companion AI"],
      ["Built", "VisaGenie on GPT-4, Vantage AI on Claude"],
    ],
    cta: "",
  },
};

const HIGHLIGHT_ORDER: HighlightId[] = ["years", "products", "ai", "xr", "retail", "degree"];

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
  {
    src: "/about-gallery/seekers-01.jpeg",
    alt: "Neha speaking at the SEEKERS 2022 innovation symposium",
    tag: "Speaking",
    title: "On stage at SEEKERS 2022",
    detail: "Invited guest speaker at the Innovation & Entrepreneurship Symposium, MIT Institute of Design, Pune.",
    rotation: "3deg",
    offset: "0px",
  },
  {
    src: "/about-gallery/seekers-02.jpeg",
    alt: "Neha demoing VR at the SEEKERS 2022 symposium",
    tag: "Speaking",
    title: "Demoing VR at SEEKERS 2022",
    detail: "A live VR demo at MIT Institute of Design, Pune.",
    rotation: "-2.4deg",
    offset: "22px",
  },
  {
    src: "/about-gallery/teaching-01.jpeg",
    alt: "Neha presenting an XR healthcare project",
    tag: "Speaking",
    title: "Showcasing XR for healthcare",
    detail: "Presenting my healthcare XR work from Immersive.",
    rotation: "1.8deg",
    offset: "22px",
  },
  {
    src: "/about-gallery/teaching-02.jpeg",
    alt: "A lecture at Neha's old college",
    tag: "Teaching",
    title: "Guest lecture at my old college",
    detail: "N.D.M.V.P. College of Architecture and Center for Design, Nashik, where I studied.",
    rotation: "-3deg",
    offset: "0px",
  },
  {
    src: "/about-gallery/creative-01.jpeg",
    alt: "A drawing made by a student during a lecture",
    tag: "Teaching",
    title: "Drawn by a student, mid-lecture",
    detail: "Sketched while I taught data visualization live, August 2024.",
    rotation: "2.4deg",
    offset: "-22px",
  },
  {
    src: "/about-gallery/creative-02.jpeg",
    alt: "Messages from students after a data visualization module",
    tag: "Teaching",
    title: "One week, one virtual classroom",
    detail: "A week-long online course in data visualization for Immersive Media Design students, MIT Institute of Design, Pune.",
    rotation: "-1.6deg",
    offset: "-22px",
  },
  {
    src: "/about-gallery/community-02.jpeg",
    alt: "Students and collaborators in a design session",
    tag: "Teaching",
    title: "What my students said",
    detail: "Messages after the data visualization module, Immersive Media Design batch of 2024–26.",
    rotation: "3deg",
    offset: "0px",
  },
  {
    src: "/about-gallery/mit-studio-02.jpeg",
    alt: "A session with the Board of Studies",
    tag: "Curriculum",
    title: "In session with the Board of Studies",
    detail: "I'm a Board of Studies member for Immersive Media Design at MIT Institute of Design, Pune.",
    rotation: "-2.4deg",
    offset: "22px",
  },
  {
    src: "/about-gallery/mit-studio-01.jpeg",
    alt: "Neha with the Board of Studies team",
    tag: "Curriculum",
    title: "Board of Studies, 2024",
    detail: "With my fellow board members at MIT Institute of Design, Pune.",
    rotation: "1.8deg",
    offset: "22px",
  },
  {
    src: "/about-gallery/immersive-01.jpeg",
    alt: "Volunteering with the North Carolina XR community",
    tag: "Community",
    title: "Volunteering with NCXR",
    detail: "XR Show & Tell with the North Carolina XR community.",
    rotation: "-3deg",
    offset: "0px",
  },
  {
    src: "/about-gallery/immersive-02.jpeg",
    alt: "The North Carolina XR community at a holiday event",
    tag: "Community",
    title: "NCXR holiday event, 2025",
    detail: "Closing the year with the North Carolina XR community.",
    rotation: "2.4deg",
    offset: "-22px",
  },
  {
    src: "/about-gallery/spatial-02.jpeg",
    alt: "Volunteering at AWE USA 2026",
    tag: "Community",
    title: "Volunteering at AWE USA 2026",
    detail: "The XR and AI conference in Long Beach, California.",
    rotation: "-1.6deg",
    offset: "-22px",
  },
  {
    src: "/about-gallery/spatial-01.jpeg",
    alt: "I, Spatial at AWE USA 2026",
    tag: "Community",
    title: "I, Spatial",
    detail: "The theme of AWE USA 2026, June 15–18: humans empowered by spatial AI.",
    rotation: "3deg",
    offset: "0px",
  },
  {
    src: "/about-gallery/community-01.jpeg",
    alt: "The crew of a short film",
    tag: "Off screen",
    title: "On set for a short film",
    detail: "Part of the crew on It Holds Me.",
    rotation: "-2.4deg",
    offset: "22px",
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

function HighlightedBio({ selected, onSelect }: { selected: HighlightId | null; onSelect: (id: HighlightId) => void }) {
  const phrase = (id: HighlightId, children: string) => (
    <button type="button" className={selected === id ? "about-highlight about-highlight-active" : "about-highlight"} onClick={() => onSelect(id)}>
      {children}
    </button>
  );

  return (
    <p className="about-intro-copy">
      I design experiences at the intersection of intelligent systems and spatial computing, intuitive, empathetic, and technically grounded. With {phrase("years", "6+ years")}, I&apos;ve delivered {phrase("products", "20+ digital products")} across healthcare, enterprise, and education: it runs from {phrase("ai", "AI dashboards and conversational interfaces")} to {phrase("xr", "immersive VR worlds")} and {phrase("retail", "physical products")}. I move fluidly between 2D UX and 3D interaction design, between research insight and shipped product. I hold a {phrase("degree", "Master of Science in Artificial Intelligence")}, where I sharpened the bridge between design craft and machine intelligence.
    </p>
  );
}

function DetailPanel({ selected, onSelect }: { selected: HighlightId | null; onSelect: (id: HighlightId) => void }) {
  const detail = selected ? HIGHLIGHTS[selected] : null;
  const selectedPosition = selected ? HIGHLIGHT_ORDER.indexOf(selected) : 0;
  return (
    <aside className="about-detail-panel" aria-live="polite">
      {detail ? (
        <>
          <div className="about-panel-context">
            <div className="about-panel-label"><span />From the paragraph</div>
            <strong>“{detail.quote}”</strong>
          </div>
          <h2>{detail.title}</h2>
          <div className="about-panel-rows">
            {detail.rows.map(([label, value]) => (
              <div className="about-panel-row" key={label}>
                <span>{label}</span>
                <p>{value}</p>
              </div>
            ))}
          </div>
          {detail.cta ? <p className="about-panel-cta">{detail.cta}</p> : null}
          <div className="about-panel-pager">
            <button type="button" onClick={() => onSelect(HIGHLIGHT_ORDER[(selectedPosition - 1 + HIGHLIGHT_ORDER.length) % HIGHLIGHT_ORDER.length])}>‹ Previous</button>
            <span>{selectedPosition + 1} of {HIGHLIGHT_ORDER.length}</span>
            <button type="button" onClick={() => onSelect(HIGHLIGHT_ORDER[(selectedPosition + 1) % HIGHLIGHT_ORDER.length])}>Next ›</button>
          </div>
        </>
      ) : (
        <>
          <div className="about-panel-label"><span />6 highlights in this paragraph</div>
          <h2>The story behind the words</h2>
          <p>Hover or tap a highlighted phrase. Its details open here, so the paragraph stays readable.</p>
          <div className="about-panel-index">
            {HIGHLIGHT_ORDER.map((id, index) => (
              <button type="button" key={id} onClick={() => onSelect(id)}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{HIGHLIGHTS[id].quote}</strong>
                <em>→</em>
              </button>
            ))}
          </div>
        </>
      )}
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

function GalleryIcon({ icon }: { icon: "close" | "previous" | "next" }) {
  if (icon === "close") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m7 7 10 10M17 7 7 17" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={icon === "previous" ? "m14.5 5-7 7 7 7" : "m9.5 5 7 7-7 7"} />
    </svg>
  );
}

function GalleryCard({
  photo,
  index,
  onOpen,
}: {
  photo: (typeof GALLERY_IMAGES)[number];
  index: number;
  onOpen: (index: number) => void;
}) {
  return (
    <button
      type="button"
      className="about-gallery-card"
      style={{
        "--gallery-rotation": photo.rotation,
        "--gallery-offset": photo.offset,
      } as CSSProperties}
      onClick={() => onOpen(index)}
      aria-label={`Open ${photo.title}`}
    >
      <span className="about-gallery-card-image">
        <Image src={photo.src} alt={photo.alt} fill sizes="276px" />
      </span>
      <span className="about-gallery-card-caption">
        <span className="about-gallery-card-tag">{photo.tag}</span>
        <strong>{photo.title}</strong>
      </span>
    </button>
  );
}

function GalleryRail({ onOpen }: { onOpen: (index: number) => void }) {
  const railRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({ active: false, startX: 0, startScrollLeft: 0 });
  const suppressClickRef = useRef(false);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const rail = railRef.current;
    if (!rail) return;
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startScrollLeft: rail.scrollLeft,
    };
    suppressClickRef.current = false;
    if (event.pointerType === "touch") rail.setPointerCapture(event.pointerId);
    rail.dataset.dragging = "true";
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    const drag = dragRef.current;
    if (!rail || !drag.active) return;
    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > 5) suppressClickRef.current = true;
    if (suppressClickRef.current && !rail.hasPointerCapture(event.pointerId)) {
      rail.setPointerCapture(event.pointerId);
    }
    rail.scrollLeft = drag.startScrollLeft - delta;
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rail = railRef.current;
    if (!rail || !dragRef.current.active) return;
    dragRef.current.active = false;
    rail.dataset.dragging = "false";
    if (rail.hasPointerCapture(event.pointerId)) rail.releasePointerCapture(event.pointerId);
  };

  const handleCardClick = (index: number) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    onOpen(index);
  };

  return (
    <div
      ref={railRef}
      className="about-gallery-rail"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className="about-gallery-track">
        {GALLERY_IMAGES.map((photo, index) => (
          <GalleryCard key={photo.src} photo={photo} index={index} onOpen={handleCardClick} />
        ))}
        <span className="about-gallery-end-space" aria-hidden />
      </div>
    </div>
  );
}

function GalleryViewer({
  photo,
  index,
  onClose,
  onStep,
}: {
  photo: (typeof GALLERY_IMAGES)[number];
  index: number;
  onClose: () => void;
  onStep: (direction: -1 | 1) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const scrollY = window.scrollY;
    const html = document.documentElement;
    const body = document.body;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyStyles = {
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      width: body.style.width,
    };
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onStep(-1);
      if (event.key === "ArrowRight") onStep(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyStyles.overflow;
      body.style.position = previousBodyStyles.position;
      body.style.top = previousBodyStyles.top;
      body.style.width = previousBodyStyles.width;
      window.scrollTo(0, scrollY);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, onStep]);

  return (
    <div className="about-gallery-viewer" role="dialog" aria-modal="true" aria-labelledby="gallery-viewer-title">
      <button type="button" className="about-gallery-viewer-backdrop" onClick={onClose} aria-label="Close photo viewer" />
      <div className="about-gallery-viewer-layout">
        <div
          className="about-gallery-viewer-photo"
        >
          <Image src={photo.src} alt={photo.alt} fill sizes="min(70vw, 900px)" priority />
        </div>
        <div className="about-gallery-viewer-info">
          <div className="about-gallery-viewer-copy">
            <span>{photo.tag}</span>
            <h2 id="gallery-viewer-title">{photo.title}</h2>
            <p>{photo.detail}</p>
          </div>
          <div className="about-gallery-viewer-controls">
            <button type="button" className="about-gallery-viewer-button" onClick={() => onStep(-1)} aria-label="Previous photo">
              <GalleryIcon icon="previous" />
            </button>
            <span>{index + 1} of {GALLERY_IMAGES.length}</span>
            <button type="button" className="about-gallery-viewer-button" onClick={() => onStep(1)} aria-label="Next photo">
              <GalleryIcon icon="next" />
            </button>
          </div>
        </div>
        <button ref={closeRef} type="button" className="about-gallery-viewer-close about-gallery-viewer-button" onClick={onClose} aria-label="Close photo viewer">
          <GalleryIcon icon="close" />
        </button>
      </div>
    </div>
  );
}

function AboutGallery() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const openViewer = useCallback((index: number) => {
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelectedIndex(index);
  }, []);
  const closeViewer = useCallback(() => {
    setSelectedIndex(null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);
  const stepViewer = useCallback((direction: -1 | 1) => {
    setSelectedIndex((current) => {
      if (current === null) return current;
      return (current + direction + GALLERY_IMAGES.length) % GALLERY_IMAGES.length;
    });
  }, []);
  const selectedPhoto = selectedIndex === null ? null : GALLERY_IMAGES[selectedIndex];

  return (
    <section className="about-gallery-section" aria-labelledby="gallery-title">
      <div className="about-gallery-heading about-container">
        <p className="about-eyebrow">Outside the interface</p>
        <h2 id="gallery-title">A life made of details</h2>
        <p>Teaching, speaking, and building community around design and XR.</p>
      </div>
      <GalleryRail onOpen={openViewer} />
      <div className="about-gallery-meta about-container">
        <span>Scroll or drag sideways. Click a photo to open it.</span>
        <span>{GALLERY_IMAGES.length} photos</span>
      </div>
      {selectedPhoto && typeof document !== "undefined" && createPortal(
        <GalleryViewer
          photo={selectedPhoto}
          index={selectedIndex ?? 0}
          onClose={closeViewer}
          onStep={stepViewer}
        />,
        document.body,
      )}
    </section>
  );
}

function Expertise() {
  return (
    <section className="about-section about-container">
      <SectionHeading eyebrow="Expertise" title="Four lenses, one practice" />
      <SkillsGravity />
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
  const activeMeta = groups.find((group) => group.tools.includes(activeTool));
  const usedIn = projectsForTool(activeTool);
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
            {item.id !== "all" ? <Image src={LENSES[item.id].nodeEyeSmall} alt="" width={24} height={24} /> : null}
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
      <div className="about-tool-detail">
        <span className="about-tool-detail-mark">{TOOL_MARKS[activeTool] ?? "Un"}</span>
        <div>
          <span>{activeTool}</span>
          <strong>{activeMeta ? `${activeMeta.title} · ${activeMeta.filter.toUpperCase()}` : "Toolkit"}</strong>
        </div>
        {usedIn.length ? (
          <div>
            <span>Used in</span>
            <strong>
              {usedIn.map((project) => (
                <Link key={project.href} href={project.href}>
                  {project.title}
                </Link>
              ))}
            </strong>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export default function AboutPage() {
  const [selected, setSelected] = useState<HighlightId | null>(null);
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
