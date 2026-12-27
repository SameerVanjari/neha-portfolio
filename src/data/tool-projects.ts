import { CASE_STUDIES } from "@/data/case-studies";

/**
 * Toolkit → published case studies.
 *
 * Only tools named in a project's own case data (TOOLS / STACK facts, tool
 * lists, or explicit build notes) are listed. Skills on the resume, homepage
 * "Used in" blurbs, and job-description tooling are not enough. Greenware
 * names Rhino on the homepage but has no case page, so it is omitted.
 *
 * Up to three links, in the public CASE_STUDIES order.
 */
export type ToolProjectLink = {
  title: string;
  href: string;
};

const TOOL_CASE_IDS: Record<string, readonly string[]> = {
  "Arduino UNO": [
    "swap-world",
    "smart-door-locking-system",
    "interactive-learning-aid",
  ],
  "Unity 3D": [
    "swap-world",
    "physiotraining",
    "experience-rajasthan",
    "broken-mile",
    "ifsg-virtual-retail",
    "ascension",
    "hbo-charm-city-kings",
    "inspirit-dna",
    "inspirit-physics",
    "harvard-medtech",
  ],
  "C# (Unity)": ["swap-world"],
  "3ds Max": ["experience-rajasthan", "broken-mile"],
  Maya: ["broken-mile", "inspirit-dna"],
  Blender: ["broken-mile"],
  "Vectary 3D": ["ascension"],
  Vuforia: ["ascension"],
  ShapesXR: ["broken-mile"],
  "Tilt Brush": ["ifsg-virtual-retail", "made-for-joy"],
  "Reality Composer": ["ifsg-virtual-retail"],
  "8th Wall": [
    "feed-the-children",
    "td-bank-one-vanderbilt",
    "turtle-bay-resort",
  ],
  Figma: [
    "broken-mile",
    "ifsg-virtual-retail",
    "research-recommender",
    "visagenie",
    "ascension",
    "focus",
  ],
  Photoshop: ["broken-mile", "ifsg-virtual-retail", "modelo-seattle-kraken"],
  Illustrator: ["broken-mile", "modelo-seattle-kraken"],
  "After Effects": [
    "broken-mile",
    "hbo-charm-city-kings",
    "td-bank-one-vanderbilt",
    "modelo-seattle-kraken",
  ],
  "Premiere Pro": ["broken-mile", "hbo-charm-city-kings"],
  Audition: ["broken-mile"],
  Sketch: ["broken-mile"],
  Python: ["vantage-ai", "research-recommender", "visagenie"],
  LangChain: ["visagenie"],
  React: ["visagenie"],
  JavaScript: ["visagenie"],
  CSS: ["visagenie"],
  "Claude API": ["xr-roundup", "vantage-ai"],
};

const CASE_RANK = new Map(CASE_STUDIES.map((study, index) => [study.id, index]));

export function projectsForTool(tool: string): ToolProjectLink[] {
  const ids = TOOL_CASE_IDS[tool];
  if (!ids?.length) return [];
  return [...ids]
    .sort((a, b) => (CASE_RANK.get(a) ?? 999) - (CASE_RANK.get(b) ?? 999))
    .slice(0, 3)
    .flatMap((id) => {
      const study = CASE_STUDIES.find((entry) => entry.id === id);
      return study ? [{ title: study.title, href: `/projects/${study.id}` }] : [];
    });
}
