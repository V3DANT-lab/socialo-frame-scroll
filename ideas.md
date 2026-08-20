# Socialo Frame Scroll — Design Direction

## Three possible approaches

| Theme Name | Very Brief Intro | Probability |
| --- | --- | --- |
| **Liquid Editorial** | An atmospheric, editorial product launch where the scroll-controlled visual sequence feels like a story unfolding through translucent magazine folios. | 0.07 |
| **Signal Room** | A sparse black-and-alabaster interface structured like an audio control room, with technical labels and a decisive data-forward rhythm. | 0.03 |
| **Soft Index** | A warm, tactile directory aesthetic that treats the product as an organized collection of conversations and content. | 0.09 |

## Chosen approach: Liquid Editorial

### Design Movement

**Contemporary editorial minimalism** informed by high-fashion digital magazines and modern product-film sites. The supplied image sequence is treated as a living cover visual, not as a decorative video substitute.

### Core Principles

1. **Scroll is the director.** The image sequence maps directly to scroll position so each frame advances with a tightly synchronized, immediate response.
2. **Glass with restraint.** Navigation uses a cool translucent material with a hairline border and measured blur, never a bulky card.
3. **Whitespace creates pacing.** Large quiet zones hold the animation in focus while copy enters in short, editorial blocks at intentional moments.
4. **Type is light but purposeful.** Thin, wide letterforms set the navigation and metadata apart from more assertive product statements.

### Color Philosophy

The interface uses **ink black, fog gray, and pearl white**, with a narrow electric-lilac signal used only for interaction and status. This keeps the moving image sequence visually dominant while giving Socialo a recognizable high-contrast signature.

### Layout Paradigm

The landing page operates as a **scroll-stage** rather than a traditional stacked hero. A fixed canvas hosts the frame sequence while translucent editorial panels glide through the vertical route. Text is offset to edges and corners rather than centered in a conventional marketing grid.

### Signature Elements

1. A **frosted, pill-shaped navigation rail** with thin all-caps labels.
2. A **scroll index** at the edge of the stage that reports the current frame position.
3. **Ghost panels**: softly bordered translucent copy blocks which appear and recede as the sequence progresses.

### Interaction Philosophy

Interactions are direct and quiet. Navigation anchors glide to the right part of the scroll story; the primary action provides precise tactile feedback. The frame canvas responds without lag and the current position is always visually legible.

### Animation

Use a `requestAnimationFrame` loop with a target-frame value driven by normalized scroll. Smooth the visual interpolation lightly enough to feel polished but keep the catch-up rate high so fast scrolls do not desynchronize. Layer entrances use only transform and opacity, with short 180–260ms transitions. Reduced-motion users see a stable key frame and a conventional content layout.

### Typography System

**Manrope** provides the expressive display weight for statements and **DM Sans** provides a slim, highly legible navigation and interface voice. Navigation uses 400 weight, uppercase tracking, and compact text. Headlines use 500–700 weight with tight tracking; body copy remains 400 with generous line-height.

### Brand Essence

**Socialo turns scattered social work into a single, deliberate publishing rhythm for modern teams.**

Personality: **clear, kinetic, considered**.

### Brand Voice

Copy should sound concise, practical, and observant rather than overly promotional. Headlines state the advantage in a few words; microcopy describes the moment or outcome.

Example lines: “Plan once. Publish with clarity.” and “Your next social moment, already in motion.”

### Wordmark & Logo

Use a compact **four-spark aperture mark**: four rounded vertical rays around a negative-space center, suggesting a captured moment and connected social channels. Pair it with a custom-spaced SOCIALO wordmark in the navigation.

### Signature Brand Color

**Signal Lilac — `#A78BFA`**. Use it sparingly for the current scroll indicator, active states, and the brand mark’s focal detail.

## Asset Findings

The supplied 256-frame sequence opens with small glowing cyan and blue geometric particles on a near-black field, then resolves into a luminous translucent phone-like slab with cool teal and violet edge lighting. The page therefore keeps the primary stage dark, uses cool signal accents, and reserves the most legible empty left-side space for short editorial copy.

## Style Decisions

- The product story is framed as a social publishing workflow for teams: planning, organizing, reviewing, and publishing with clarity.
- Signal Lilac (`#A78BFA`) carries active states, frame position, the primary action, and the brand signature; cyan and teal remain ambient light within the supplied sequence only.
- The first screen repeats the four-spark aperture mark and custom-spaced SOCIALO wordmark so the dark editorial setting is recognizably branded.

## Aave Glass Study — Transferable Findings

The reference treats glass as a **small, purposeful lens**, not as a uniform blurred layer. Its strongest cues are a subtle inner highlight, a delicate rim, restrained transparency, a low-amplitude color fringe, and an independent highlight surface that keeps controls legible over moving content. The article also favors glass elements that move cheaply: moving the lens region instead of regenerating its visual map during position changes, and keeping content live and interactive beneath the material.

For Socialo, this translates into layered CSS glass rather than a full custom refraction shader: calibrated translucent gradients, fine rim-light pseudo-elements, isolated compositing layers, limited backdrop blur, and lilac light edges. The frame renderer remains independent from these overlays so its scroll-driven playback stays responsive.

The Aave article explains its bespoke lens through an SVG `feDisplacementMap`, while the MDN reference confirms that primitive spatially displaces one image using pixel values from another. For this frame-heavy site, the adaptation will keep that **lens logic** as a visual metaphor rather than filter every animated pixel at runtime: the canvas continues to render only the frame sequence, and the interface glass relies on compositor-friendly opacity, transforms, carefully bounded blur, highlights, and edge chroma. Sources consulted: [Aave, Building Glass for the Web](https://aave.com/design/building-glass-for-the-web) and [MDN, feDisplacementMap](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap).

## Focused Aave-Inspired Adaptation

Socialo’s navigation becomes a single **soft lens**: deep transparent material, a cool internal glow, a crisp outer rim, and a tiny lilac glint concentrated near the brand mark. Each editorial panel becomes a distinct glass object with a transparent core, a brighter upper-left specular edge, a faint violet-to-aqua chromatic seam, and deep shadow only where it separates from the animated field. Labels use thin DM Mono, body uses airy DM Sans, and headings move to Instrument Sans with lower weight and closer rhythm for a more elegant, intentional voice.
