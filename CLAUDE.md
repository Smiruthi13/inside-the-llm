# Inside the LLM

A scroll-driven 3D website that teaches beginners how language models work. See README.md for setup and structure.

## Rules that matter here

- Accuracy beats spectacle. Never present invented probabilities, weights or outputs as real. Every exhibit's panel says what is real and what is illustrative; keep those notes true when changing anything.
- Don't imply that a model thinks or understands like a person.
- Write for someone new to AI: short, plain sentences, terms introduced once and listed in `src/data/glossary.ts`.
- The 3D must explain something. No decorative objects.
- Scroll progress lives in `src/lib/stage.ts`, never in React state. Exhibits read it in `useFrame`.
- Create GSAP work inside `useGSAP` and `gsap.matchMedia()` so it cleans up and respects `prefers-reduced-motion`.
- Everything must also work with reduced motion, without WebGL (`/?flat`), by keyboard, and at 375px wide.
- Dispose of any geometry, material or texture created by hand.
- No external requests at runtime, and nothing a visitor types leaves the page.
