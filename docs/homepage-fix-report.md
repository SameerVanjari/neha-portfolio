# Homepage issue-fix report

Updated: 2026-12-25  
Route verified: `/`  
Verification viewport: connected in-app browser, 289 × 575 CSS px (narrow layout)

## Status sheet

| ID | Issue | Status | Evidence |
| --- | --- | --- | --- |
| 01 | Product model texture artifacts / inner flicker | Resolved | [Product model screenshot](./screenshots/homepage-product-model.png) |
| 02 | Hero model interaction | Resolved | [Product model screenshot](./screenshots/homepage-product-model.png) |
| 03 | Artwork/content being trimmed | Resolved | [Thumbnail screenshot](./screenshots/homepage-thumbnails.png) |
| 04 | Homepage visual alignment with the Figma structure | Resolved for the active homepage | [Thumbnail screenshot](./screenshots/homepage-thumbnails.png) |
| 05 | Client/collaborator list needs motion | Resolved | [Marquee screenshot](./screenshots/homepage-proof-marquee.png) |
| 06 | Standalone facts section | Resolved | No standalone facts block is rendered by the active `LensHome` route; project context remains attached to each work card. |
| 07 | Toolkit/tools section unfinished | Removed from the homepage per follow-up direction | The standalone Toolkit section is no longer rendered; the compact toolkit summary remains in About. |
| 08 | Project thumbnails need updating | Resolved in the active homepage presentation | [Thumbnail screenshot](./screenshots/homepage-thumbnails.png) |

## What changed

### 01 — Product model quality

- Kept the authored GLB texture and normal detail while normalizing imported texture filtering and anisotropy.
- Set the product material to a stable matte response by removing the noisy packed metalness/roughness maps from the cloned hero material.
- Reduced the product normal strength so the inner surface does not shimmer at hero scale.
- Kept the inner cavity readable with the dedicated product lighting branch.

### 02 — Hero interaction

- The cursor response is now two-axis and spring-damped, with a short hold on
  exit so the model does not snap back.
- The response is gated by a circular model halo rather than the whole right
  half of the hero, matching the footer orb’s radial feel.
- Reduced-motion users retain a static three-quarter pose.

### 03 — Artwork clipping

- Homepage project artwork now uses `object-contain` inside the framed thumbnail.
- Featured and standard cards use responsive aspect ratios on narrow screens instead of forcing a tall crop.
- The full artwork remains visible while the frame retains the dark project surface.

### 04 — Figma structure

- Kept the active dark lens system’s intended sequence: hero → proof → selected work → belief → about.
- Preserved the responsive two-column/stacked behavior and aligned the work cards around the supplied project imagery.

### 05 — Client/collaborator motion

- Replaced the static client row with a seamless, duplicated right-to-left marquee.
- The marquee pauses on hover/focus and falls back to one readable static list under reduced motion.

### 06 — Facts

- The active homepage does not render the legacy standalone facts band.
- Contextual metadata stays with each project card rather than being detached into a separate section.

### 07 — Toolkit

- Removed the standalone periodic-table Toolkit section from the homepage.
- Kept the compact toolkit summary inside the About rows so the information
  remains available without adding another large section.

### 08 — Project thumbnails

- Retained the local Figma-aligned project image mapping in `src/data/lenses.ts`.
- Updated the presentation so the supplied thumbnail artwork is not clipped by the card frame.

## Verification

- `npx tsc --noEmit` — passed.
- `npm run lint` — passed with existing repository warnings only; no errors.
- `git diff --check` — passed.
- Browser verification — homepage loaded without application console errors; the only captured console entries were stale dev-server HMR connection noise after the temporary server restart.

## Follow-up verification

- **Wood model source:** passed. The tracked
  `public/models/product-v2.glb` is now a Meshopt/WebP export of the latest
  WhatsApp-supplied `Product 2 (wood).glb` source; the settled model rendered
  with a clean lower edge and stable inner cavity.
- **Clients and collaborators:** passed. Recognition pills were removed and
  the roster now has deliberate vertical breathing room.
- **Homepage Toolkit:** passed. No standalone `[aria-label="Toolkit"]` section
  is rendered under `main`; the compact About toolkit row remains.
- **Hero hover:** passed. Pointer response is circular and two-axis, with
  spring-damped yaw and pitch.
- **Footer hover surface:** passed in CSS. The interactive footer wrapper is
  260 × 260 px while the visible model remains inset to a 200 × 200 px area,
  increasing the hit area without enlarging the orb itself.
- **Source-model transfer:** the latest authored geometry is compressed to a
  tracked 12 MB hero asset and transferred 7.7 MB in the production browser
  run, avoiding the original 96 MB master download while preserving the
  supplied mesh.

## Production test run

Tested against `next start` on `http://localhost:3001/` after a fresh
production build.

### Issue verification

- **Product model:** passed. Product lens selected, WebGL canvas active, inner
  cavity remained stable, and the settled model no longer showed the dissolve
  shader’s stray orange speckles after the shader gate was added.
- **Hero interaction:** passed. Selecting Product updated both the hero and work
  filter; the interaction trace recorded one short task with 21.6 ms of
  blocking time.
- **Thumbnail clipping:** passed. All tested project images returned HTTP 200
  and used `object-fit: contain`.
- **Homepage structure:** passed. Rendered order is Introduction → Clients and
  collaborators → Selected work → What I believe → About Neha.
- **Client marquee:** passed. Four duplicated sets / 28 roster items were
  present with the `home-client-loop` animation.
- **Facts:** passed. No `.mcp-facts` block is rendered under `.home-root`.
- **Toolkit:** passed. 21 tool buttons rendered, the grid is horizontally
  scrollable on the narrow viewport, and no placeholder assignment text remains.
- **Thumbnail mappings:** passed. All project image URLs across All, Product,
  UX, XR, and AI filters returned HTTP 200.

### Performance findings

- **Scroll trace:** passed — 0 long tasks and 0 ms long-task blocking during
  repeated page scrolling; maximum recorded task was 48.8 ms.
- **Lens-change trace:** passed with a minor watch item — 1 long task, 71.6 ms
  maximum task duration, and 21.6 ms blocking during the Product lens change.
- **Initial-load trace:** watch item — 5 long tasks, 299.5 ms total blocking,
  and a 187.3 ms maximum task. This is concentrated in first-load WebGL/GLB
  loading and shader setup; the CPU sample was otherwise 5.7 s idle in a 6.1 s
  window.
- The native browser harness does not bundle Lighthouse, so Lighthouse scores
  were unavailable. Renderer trace, CPU sampling, network checks, and console
  checks were used instead.
