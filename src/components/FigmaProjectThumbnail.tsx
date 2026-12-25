/* eslint-disable @next/next/no-img-element */
import type { CaseStudy } from "@/data/case-studies";

const BASE = "/figma/thumbnails";

const DIRECT_THUMBNAILS = {
  ascension: "ascension.jpg",
  "made-for-joy": "made-for-joy.png",
  "ifsg-virtual-retail": "isfg.png",
  "research-recommender": "research.png",
  visagenie: "visagenie.png",
} as const;

type DeviceThumbnailKind = "clarity" | "pausa";

function FullBleedThumbnail({ file }: { file: string }) {
  return <img src={`${BASE}/${file}`} alt="" loading="lazy" className="figma-thumbnail__full" />;
}

function Glow({ file, variant = "device" }: { file: string; variant?: "device" | "xr" }) {
  return (
    <img
      src={`${BASE}/${file}`}
      alt=""
      aria-hidden
      loading="lazy"
      className={`figma-thumbnail__glow figma-thumbnail__glow--${variant}`}
    />
  );
}

function DeviceThumbnail({ kind }: { kind: DeviceThumbnailKind }) {
  const isPausa = kind === "pausa";
  const files = isPausa
    ? {
        background: "#141b34",
        glow: "pausa-glow.svg",
        floor: "pausa-floor-shadow.svg",
        laptopScreen: "pausa-laptop-screen.png",
        phoneScreen: "pausa-phone-screen.png",
      }
    : {
        background: "#16262d",
        glow: "clarity-glow.svg",
        floor: "clarity-floor-shadow.svg",
        laptopScreen: "clarity-laptop-screen.png",
        phoneScreen: "clarity-phone-screen.png",
      };

  return (
    <div className="figma-thumbnail" style={{ background: files.background }}>
      <div className="figma-thumbnail__canvas">
        <Glow file={files.glow} />
        <div className="figma-thumbnail__devices figma-thumbnail__devices--desktop">
          <img loading="lazy" src={`${BASE}/${files.floor}`} alt="" className="figma-thumbnail__floor" />
          <img loading="lazy" src={`${BASE}/${files.laptopScreen}`} alt="" className="figma-thumbnail__laptop-screen" />
          <img loading="lazy" src={`${BASE}/laptop-frame.png`} alt="" className="figma-thumbnail__laptop-frame" />
          <img loading="lazy" src={`${BASE}/${files.phoneScreen}`} alt="" className="figma-thumbnail__phone-screen" />
          <img loading="lazy" src={`${BASE}/phone-frame.png`} alt="" className="figma-thumbnail__phone-frame" />
        </div>
      </div>
    </div>
  );
}

function BrowserThumbnail() {
  return (
    <div className="figma-thumbnail figma-thumbnail--vantage" style={{ background: "#16171c" }}>
      <div className="figma-thumbnail__canvas">
        <Glow file="vantage-glow.svg" />
        <div className="figma-thumbnail__browser">
          <div className="figma-thumbnail__browser-bar">
            <img loading="lazy" src={`${BASE}/vantage-dot-red.svg`} alt="" />
            <img loading="lazy" src={`${BASE}/vantage-dot-yellow.svg`} alt="" />
            <img loading="lazy" src={`${BASE}/vantage-dot-green.svg`} alt="" />
          </div>
          <img loading="lazy" src={`${BASE}/vantage.png`} alt="" className="figma-thumbnail__browser-screen" />
        </div>
      </div>
    </div>
  );
}

function CenteredDevicesThumbnail({ kind }: { kind: "feed" | "xr" }) {
  const isXr = kind === "xr";
  return (
    <div className="figma-thumbnail" style={{ background: isXr ? "#0b1630" : "#1e1814" }}>
      <div className="figma-thumbnail__canvas">
        <Glow file={isXr ? "xr-glow.svg" : "clarity-feed-glow.svg"} variant={isXr ? "xr" : "device"} />
        <img
          loading="lazy"
          src={`${BASE}/${isXr ? "xr-devices.png" : "feed-devices.png"}`}
          alt=""
          className="figma-thumbnail__centered-devices"
        />
      </div>
    </div>
  );
}

function ResearchThumbnail() {
  return (
    <div className="figma-thumbnail" style={{ background: "#a4c5ff" }}>
      <div className="figma-thumbnail__canvas">
        <div className="figma-thumbnail__research-band" />
        <img loading="lazy" src={`${BASE}/research.png`} alt="" className="figma-thumbnail__research-cover" />
      </div>
    </div>
  );
}

function ThumbnailById({ id }: { id: string }) {
  if (id === "clarity") return <DeviceThumbnail kind="clarity" />;
  if (id === "pausa") return <DeviceThumbnail kind="pausa" />;
  if (id === "feed-the-children") return <CenteredDevicesThumbnail kind="feed" />;
  if (id === "xr-roundup") return <CenteredDevicesThumbnail kind="xr" />;
  if (id === "vantage-ai") return <BrowserThumbnail />;
  if (id === "research-recommender") return <ResearchThumbnail />;

  const file = DIRECT_THUMBNAILS[id as keyof typeof DIRECT_THUMBNAILS];
  return file ? (
    <div className="figma-thumbnail figma-thumbnail--direct">
      <div className="figma-thumbnail__canvas">
        <FullBleedThumbnail file={file} />
      </div>
    </div>
  ) : null;
}

export default function FigmaProjectThumbnail({ study }: { study: Pick<CaseStudy, "id"> }) {
  return (
    <div className="figma-thumbnail__root" aria-hidden>
      <ThumbnailById id={study.id} />
    </div>
  );
}
