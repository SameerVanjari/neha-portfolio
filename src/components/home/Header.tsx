"use client";

import Link from "next/link";
import { useState } from "react";
import { useLoadStage } from "@/components/LoadStage";

/** Shared dark header — identical across the home and About routes. */
export default function Header() {
  const { stage } = useLoadStage();
  const [open, setOpen] = useState(false);
  return (
    <header
      data-shown={stage !== "loading"}
      className="fade relative z-20 flex items-center justify-between gap-[12px] px-4 py-4 sm:px-6 lg:px-[132px] lg:py-[22px]"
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

      <nav aria-label="Primary" className="hidden items-center gap-[16px] sm:flex sm:gap-[24px] lg:gap-[32px]">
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
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-10 w-10 shrink-0 flex-col items-center justify-center gap-1 rounded-full border border-[#b49cff]/40 text-[#f3f1ff] sm:hidden"
      >
        <span className="h-px w-4 bg-current" />
        <span className="h-px w-4 bg-current" />
        <span className="h-px w-4 bg-current" />
      </button>
      {open ? (
        <nav
          aria-label="Mobile primary"
          className="absolute inset-x-4 top-[calc(100%-4px)] flex flex-col gap-1 rounded-2xl border border-[#b49cff]/30 bg-[#0a0918] p-3 shadow-[0_18px_40px_rgba(0,0,0,0.3)] sm:hidden"
        >
          <Link href="/projects" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-[#f3f1ff]">Work</Link>
          <Link href="/about" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-[#f3f1ff]">About</Link>
          <Link href="/blog" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-[#f3f1ff]">Writing</Link>
          <a href="/resume.pdf" target="_blank" rel="noreferrer" className="rounded-xl px-3 py-3 text-[#f3f1ff]">Resume</a>
        </nav>
      ) : null}
    </header>
  );
}
