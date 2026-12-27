"use client";

import { useCallback, useRef, useState } from "react";

function PlayGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8.2 5.1v13.8L19.2 12 8.2 5.1z" />
    </svg>
  );
}

/**
 * Click-to-play video with a persistent overlay until the visitor starts it.
 * Native controls appear after play so pause / scrub / volume stay available.
 */
export function CaseVideo({
  src,
  poster,
  className = "",
  videoClassName = "h-full w-full object-cover",
  label,
}: {
  src: string;
  poster?: string;
  className?: string;
  videoClassName?: string;
  label?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);

  const play = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = false;
    void el
      .play()
      .then(() => setStarted(true))
      .catch(() => {
        el.muted = true;
        void el.play().then(() => setStarted(true));
      });
  }, []);

  return (
    <div className={`case-video relative overflow-hidden bg-black ${className}`}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        controls={started}
        className={`block ${videoClassName}`}
        aria-label={label}
        onPlay={() => setStarted(true)}
      />
      {!started ? (
        <button
          type="button"
          onClick={play}
          className="absolute inset-0 z-10 grid place-items-center bg-black/25 transition-colors hover:bg-black/35"
          aria-label="Play video"
        >
          <span className="grid size-16 place-items-center rounded-full bg-white text-[#111] shadow-[0_10px_28px_rgba(0,0,0,0.32)]">
            <PlayGlyph />
          </span>
        </button>
      ) : null}
    </div>
  );
}
