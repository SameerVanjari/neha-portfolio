"use client";

import Link from "next/link";
import { useLoadStage } from "@/components/LoadStage";

/** Shared dark header — identical across the home and About routes. */
export default function Header() {
  const { stage } = useLoadStage();
  return (
    <header
      data-shown={stage !== "loading"}
      className="fade flex items-center justify-between gap-[12px] px-4 py-4 sm:px-6 lg:px-[132px] lg:py-[22px]"
    >
      <Link href="/" className="flex shrink-0 items-center gap-[8px] lg:gap-[12px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/figma/brand/logo.png"
          alt=""
          aria-hidden
          className="h-[32px] w-[44px] rounded-[6px] object-cover"
        />
        <span className="home-display hidden text-[18px] font-bold text-[#f3f1ff] sm:inline">Neha Mayacharya</span>
      </Link>

      <nav aria-label="Primary" className="flex items-center gap-[16px] sm:gap-[24px] lg:gap-[32px]">
        <Link
          href="/projects"
          className="home-body text-[14px] text-[#f3f1ff] transition-opacity hover:opacity-60 lg:text-[15px]"
        >
          Work
        </Link>
        <Link
          href="/about"
          className="home-body text-[14px] text-[#f3f1ff] transition-opacity hover:opacity-60 lg:text-[15px]"
        >
          About
        </Link>
        <Link
          href="/blog"
          className="home-body text-[14px] text-[#f3f1ff] transition-opacity hover:opacity-60 lg:text-[15px]"
        >
          Writing
        </Link>
        <a
          href="/resume.pdf"
          target="_blank"
          rel="noreferrer"
          className="home-body text-[14px] text-[#f3f1ff] transition-opacity hover:opacity-60 lg:text-[15px]"
        >
          Resume
        </a>
      </nav>
    </header>
  );
}
