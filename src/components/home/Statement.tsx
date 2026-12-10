"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { useMotionPref } from "@/components/motion/reveal";

const LINE_ONE = ["I", "design", "AI", "people", "can"] as const;
const LINE_TWO = ["understand,", "question,", "and", "overrule."] as const;

const WORD_SPRING = {
  hidden: { opacity: 0, transform: "translateY(0.35em)", filter: "blur(10px)" },
  visible: { opacity: 1, transform: "translateY(0em)", filter: "blur(0px)" },
};

function BeliefImage({
  className,
  src,
  sizes,
  reduce,
}: {
  className: string;
  src: string;
  sizes: string;
  reduce: boolean;
}) {
  const imageRef = useRef<HTMLDivElement>(null);

  const reset = () => {
    const element = imageRef.current;
    if (!element) return;
    element.dataset.hovered = "false";
    element.style.setProperty("--belief-x", "0px");
    element.style.setProperty("--belief-y", "0px");
    element.style.setProperty("--belief-rotate-x", "0deg");
    element.style.setProperty("--belief-rotate-y", "0deg");
  };

  return (
    <div
      ref={imageRef}
      className={`belief-image ${className}`}
      data-hovered="false"
      onPointerEnter={(event) => {
        if (reduce || event.pointerType === "touch") return;
        imageRef.current?.setAttribute("data-hovered", "true");
      }}
      onPointerMove={(event) => {
        if (reduce || event.pointerType === "touch") return;
        const element = imageRef.current;
        if (!element) return;
        const bounds = element.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        element.style.setProperty("--belief-x", `${(x * 10).toFixed(2)}px`);
        element.style.setProperty("--belief-y", `${(y * 8).toFixed(2)}px`);
        element.style.setProperty("--belief-rotate-x", `${(y * -8).toFixed(2)}deg`);
        element.style.setProperty("--belief-rotate-y", `${(x * 10).toFixed(2)}deg`);
      }}
      onPointerLeave={reset}
    >
      <Image src={src} alt="" fill sizes={sizes} />
    </div>
  );
}

function BeliefImages({ reduce }: { reduce: boolean }) {
  return (
    <div className="belief-images" aria-hidden="true">
      <BeliefImage className="belief-image-compass" src="/figma/icons/belief-compass.png" sizes="170px" reduce={reduce} />
      <BeliefImage className="belief-image-cube" src="/figma/icons/belief-cube.png" sizes="160px" reduce={reduce} />
      <BeliefImage className="belief-image-bubble" src="/figma/icons/belief-bubble.png" sizes="150px" reduce={reduce} />
    </div>
  );
}

/** Belief band (node 583:462) — light, centred statement with glass icons. */
export default function Statement() {
  const reduce = useMotionPref();

  return (
    <section
      id="belief"
      aria-label="What I believe"
      className="belief-section relative flex w-full flex-col items-center gap-[20px] overflow-hidden bg-[#eeebff] px-6 pb-[84px] pt-[64px] lg:pb-[130px] lg:pt-[110px]"
    >
      <BeliefImages reduce={reduce} />

      <p className="relative z-10 home-body text-[12px] font-semibold uppercase tracking-[2.16px] text-[#5b3fd9]">
        What I believe
      </p>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={{
          hidden: {},
          visible: { transition: { delayChildren: 0.1, staggerChildren: 0.045 } },
        }}
        className="relative z-10 flex flex-col px-6 text-center home-display text-[clamp(34px,4.45vw,60px)] font-bold leading-[1.06] text-[#0a0918]"
      >
        <p className="flex flex-wrap justify-center gap-x-[0.24em]">
          {LINE_ONE.map((word) => (
            <motion.span
              key={word}
              variants={WORD_SPRING}
              transition={{ duration: 0.58, ease: [0.23, 1, 0.32, 1] }}
            >
              {word}
            </motion.span>
          ))}
        </p>
        <p className="mt-[0.14em] flex flex-wrap justify-center gap-x-[0.24em] text-[#5b3fd9]">
          {LINE_TWO.map((word) => (
            <motion.span
              key={word}
              variants={WORD_SPRING}
              transition={{ duration: 0.58, ease: [0.23, 1, 0.32, 1] }}
            >
              {word}
            </motion.span>
          ))}
        </p>
      </motion.div>

      <motion.a
        href="#about"
        onClick={(event) => {
          event.preventDefault();
          const target = document.getElementById("about");
          target?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        }}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-80px" }}
        variants={WORD_SPRING}
        transition={{ duration: 0.58, ease: [0.23, 1, 0.32, 1] }}
        className="relative z-10 home-body text-[16px] font-medium text-[#5b3fd9] transition-opacity hover:opacity-70"
      >
        Here&rsquo;s how I got here ↓
      </motion.a>
    </section>
  );
}
