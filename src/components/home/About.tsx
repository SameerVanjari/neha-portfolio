"use client";

import { useState } from "react";
import Link from "next/link";
import type { HomeLens } from "@/data/lenses";
import {
  ABOUT_ROWS,
  ABOUT_TOOLKIT_MORE,
  ABOUT_TOOLKIT_PRIMARY,
} from "@/data/lenses";
import LensPortrait from "@/components/home/LensPortrait";
import { Reveal } from "@/components/motion/reveal";

const TOOL_CHIP =
  "inline-flex items-center rounded-full border border-[#1c1a45] bg-[#0e0d22] px-[10px] py-[4px] text-[12px] font-medium leading-[1.35] text-[#d8d5ee]";

/** About band (node 583:466) — photo, heading, intro, "Now" rows, link. */
export default function About({ lens }: { lens: HomeLens }) {
  const [toolkitOpen, setToolkitOpen] = useState(false);

  return (
    <section
      id="about"
      aria-label="About Neha"
      className="flex flex-col items-center gap-[40px] px-6 pb-[72px] pt-[64px] lg:flex-row lg:items-start lg:gap-[64px] lg:px-[132px] lg:pb-[72px] lg:pt-[96px]"
    >
      <Reveal className="relative h-[480px] w-full max-w-[400px] shrink-0 overflow-hidden rounded-[24px]">
          <LensPortrait key={lens.id} lensId={lens.id} />
      </Reveal>

      <div className="flex w-full flex-1 flex-col gap-[22px]">
        <Reveal delay={0.08}>
          <h2 className="home-display text-[clamp(30px,3.05vw,44px)] font-bold leading-[1.1] text-[#f3f1ff]">
            Designer, educator, and lifelong learner.
          </h2>
        </Reveal>

        <Reveal delay={0.12}>
          <p className="home-body max-w-[620px] text-[18px] leading-[1.45] text-[#aba8cc]">
            Six years designing across physical products, immersive media, and
            conversational AI.
          </p>
        </Reveal>

        <div className="home-body text-[17px]">
          {ABOUT_ROWS.map((row, i) => (
            <Reveal key={row.label} delay={0.16 + i * 0.06}>
              {row.label === "Toolkit" ? (
                <div className="flex flex-col gap-[10px] border-b border-[#1c1a45] py-[15px] lg:flex-row lg:items-start lg:justify-between lg:gap-[24px]">
                  <span className="shrink-0 text-[#8e8bb3]">{row.label}</span>
                  <div
                    id="home-toolkit-tools"
                    className="flex flex-wrap gap-[6px] lg:justify-end"
                  >
                    {ABOUT_TOOLKIT_PRIMARY.map((tool) => (
                      <span key={tool} className={TOOL_CHIP}>
                        {tool}
                      </span>
                    ))}
                    {toolkitOpen &&
                      ABOUT_TOOLKIT_MORE.map((tool) => (
                        <span key={tool} className={TOOL_CHIP}>
                          {tool}
                        </span>
                      ))}
                    <button
                      type="button"
                      onClick={() => setToolkitOpen((open) => !open)}
                      aria-expanded={toolkitOpen}
                      aria-controls="home-toolkit-tools"
                      className="inline-flex items-center rounded-full border border-[rgba(180,156,255,0.55)] bg-[#121130] px-[10px] py-[4px] text-[12px] font-semibold leading-[1.35] text-[#b49cff] transition-colors hover:border-[#b49cff] hover:bg-[#1c1a45] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b49cff]"
                    >
                      {toolkitOpen ? "Show less" : "+15"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1c1a45] py-[15px]">
                  <span className="text-[#8e8bb3]">{row.label}</span>
                  <span
                    className={`font-semibold ${
                      row.accent ? "text-[#b49cff]" : "text-[#f3f1ff]"
                    }`}
                  >
                    {row.value}
                  </span>
                </div>
              )}
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.32}>
          <Link
            href="/about"
            className="home-body inline-block text-[16px] font-semibold text-[#b49cff] transition-opacity hover:opacity-70"
          >
            More about me →
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
