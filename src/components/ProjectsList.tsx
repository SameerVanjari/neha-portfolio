"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { useMotionPref } from "@/components/motion/reveal";
import Nav from "@/components/Nav";
import { THEMES, type ThemeId } from "@/data/themes";
import { CASE_STUDIES } from "@/data/case-studies";
import Link from "next/link";
import { WordStagger } from "@/components/ui/word-stagger";
import CaseStudyCardMedia from "@/components/CaseStudyCardMedia";

const SORTS: (ThemeId | "all")[] = ["all", "ai", "xr", "ux", "product"];

const SORT_LABELS: Record<ThemeId, string> = {
  xr: "XR",
  ux: "UX",
  ai: "AI",
  product: "Product Design",
};

function isThemeId(v: string | null): v is ThemeId {
  return v === "ai" || v === "xr" || v === "ux" || v === "product";
}

export default function ProjectsList({ lens }: { lens: string | null }) {
  const router = useRouter();
  const reduce = useMotionPref();
  // Local filter state — responds immediately, independent of server re-render.
  const [sort, setSort] = useState<ThemeId | "all">(() => (isThemeId(lens) ? lens : "all"));
  const theme = THEMES[sort === "all" ? "product" : sort];
  // The same registry the homepage draws from, so the two can never disagree.
  const projects = CASE_STUDIES;

  // Sync from the URL when it changes externally (deep link, island nav, back/forward).
  const [prevLens, setPrevLens] = useState(lens);
  if (lens !== prevLens) {
    setPrevLens(lens);
    setSort(isThemeId(lens) ? lens : "all");
  }

  const changeSort = (next: ThemeId | "all") => {
    setSort(next);
    router.replace(next === "all" ? "/projects" : `/projects?lens=${next}`, { scroll: false });
  };

  const ranked = useMemo(
    () =>
      projects.map((p, index) => ({
        p,
        index,
        order: sort === "all" ? index : p.lens === sort ? index : 1000 + index,
        isMatch: sort === "all" || p.lens === sort,
      })),
    [projects, sort]
  );

  return (
    <>
      <Nav theme={theme} activeSection="projects" />
      <main className="pt-[116px] bg-[#F2EEE6] md:pt-[149px]">
        <section className="mx-auto max-w-[1280px] px-5 sm:px-6 md:px-8">
          <div className="pb-10 pt-6 md:pb-14 md:pt-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <span className="h-px w-10" style={{ background: theme.faint }} />
                  <span className="font-mono text-[11px] tracking-[0.22em]" style={{ color: theme.muted }}>
                    PROJECTS · {projects.length.toString().padStart(2, "0")}
                  </span>
                </div>
                <h1 className="font-display text-[32px] font-semibold leading-[0.9] tracking-[-0.04em] text-zinc-900 md:text-[44px] lg:text-[52px]" style={{ fontFamily: "var(--font-display)" }}>
                  Selected work
                  <span className="font-light text-zinc-400">.</span>
                </h1>
                <p className="mt-3 max-w-[520px] text-[14px] leading-[1.6] text-zinc-600">
                  Sort by perception: matching work slides to the front. Everything stays in the grid.
                </p>
              </div>

              <div className="relative z-20 flex flex-wrap gap-1.5" role="group" aria-label="Sort projects by perception">
                {SORTS.map((s) => {
                  const isActive = sort === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => changeSort(s)}
                      aria-pressed={isActive}
                      className="cursor-pointer rounded-full border px-3.5 py-1.5 font-mono text-[11px] tracking-[0.12em] transition-colors"
                      style={{
                        background: isActive ? "#111827" : "#fff",
                        color: isActive ? "#fff" : "#52525b",
                        borderColor: isActive ? "#111827" : "rgba(0,0,0,0.08)",
                      }}
                    >
                      {s === "all" ? "All" : SORT_LABELS[s]}
                    </button>
                  );
                })}
              </div>
            </div>

            <LayoutGroup id="projects-sort">
              <div className="mt-8 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:gap-6 lg:grid-cols-3">
                {ranked.map(({ p, order, isMatch }) => {
                  const cardTheme = THEMES[p.lens];
                  return (
                    <motion.div
                      key={p.id}
                      layout
                      layoutId={`project-card-${p.id}`}
                      style={{ order }}
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { layout: { type: "spring", duration: 0.5, bounce: 0.12 } }
                      }
                      animate={{ opacity: isMatch ? 1 : 0.42 }}
                      className="will-change-transform"
                    >
                      <Link
                        href={`/projects/${p.id}`}
                        className="block"
                        aria-label={[
                          p.title,
                          [p.year, p.meta].filter(Boolean).join(" · "),
                          p.role,
                          p.description,
                          p.imageAlt,
                        ]
                          .filter(Boolean)
                          .join(" — ")}
                      >
                        <article
                          className="group overflow-hidden rounded-[20px] bg-white"
                          style={{
                            border: `1px solid ${isMatch ? cardTheme.border : "rgba(0,0,0,0.06)"}`,
                            boxShadow: isMatch ? "0 8px 32px rgba(0,0,0,0.06)" : "0 4px 16px rgba(0,0,0,0.04)",
                          }}
                        >
                        <div className="relative aspect-[4/3] overflow-hidden bg-zinc-100">
                          <CaseStudyCardMedia study={p} />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                            <div
                              className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] backdrop-blur"
                              style={{ color: cardTheme.text, border: `1px solid ${cardTheme.border}` }}
                            >
                              {[p.year, p.meta].filter(Boolean).join(" · ")}
                            </div>
                          </div>
                          <div className="px-4 py-4 md:px-5 md:py-5">
                            <h2
                              className="font-display text-[16px] font-semibold leading-[1.15] tracking-[-0.02em] text-zinc-900"
                              style={{ fontFamily: "var(--font-display)" }}
                            >
                              {p.title}
                            </h2>
                            <p className="mt-1 font-mono text-[10px] tracking-[0.14em] text-zinc-500">{p.role}</p>
                            <p className="mt-3 line-clamp-2 text-[13px] leading-[1.55] text-zinc-500">{p.description}</p>
                          </div>
                        </article>
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          <div className="h-px w-full bg-black/5" />
        </section>

        <div className="mx-auto max-w-[1280px] px-6 py-8 md:px-8">
          <div className="flex flex-wrap gap-3">
            <Link href="/" className="group rounded-full border bg-white px-6 py-3 font-mono text-[12px] tracking-[0.12em] text-zinc-700" style={{ borderColor: "rgba(0,0,0,0.08)" }}>
              <WordStagger text="← Back home" />
            </Link>
            <Link href="/about" className="group rounded-full bg-zinc-900 px-6 py-3 font-mono text-[12px] tracking-[0.12em] text-white">
              <WordStagger text="About Neha →" />
            </Link>
          </div>
        </div>

        <footer className="mx-auto max-w-[1280px] px-6 pb-10 md:px-8">
          <div className="h-px w-full bg-black/5" />
          <div className="flex justify-start pt-6 font-mono text-[10px] tracking-[0.12em] text-zinc-400">
            <span>© 2026 NEHA</span>
          </div>
        </footer>
      </main>
    </>
  );
}
