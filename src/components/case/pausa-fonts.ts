/**
 * Reuse the fonts loaded by the root layout. Loading Google fonts from this
 * client-side case component breaks the Next/Turbopack font resolver.
 */
export const recordDisplay = { style: { fontFamily: "var(--font-serif)" } } as const;
export const recordSans = { style: { fontFamily: "var(--font-body)" } } as const;
export const recordSerif = { style: { fontFamily: "var(--font-serif)" } } as const;
