<div align="center">

# Inside the LLM

**A journey through the mind of a language model.**

An interactive 3D website that shows how AI chatbots turn your words into a reply.<br>
No background in AI needed. Just scroll.

[![Live site](https://img.shields.io/badge/Live_site-Open-4fe3ff?style=for-the-badge&labelColor=050816)](https://inside-the-llm-one.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js_16-0b1233?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-0b1233?logo=typescript&logoColor=6f9bff)
![Three.js](https://img.shields.io/badge/Three.js-0b1233?logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-0b1233?logo=gsap&logoColor=45dcc0)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0b1233?logo=tailwindcss&logoColor=4fe3ff)

<a href="https://inside-the-llm-one.vercel.app"><img src="docs/images/hero.jpg" alt="Opening screen: the title Inside the LLM beside small dots that spell 'every word leaves a trace of the words around it'" width="100%"></a>

</div>

## About

Inside the LLM works like a small science museum. You scroll through one continuous 3D world, and each chapter takes you a step deeper into the model. Every chapter tells a short story, hands you an experiment to try, then sums it up with an everyday comparison and a one-question check.

![Words flowing into a ball of small dials surrounded by a neural network](docs/images/network.jpg)

## How an LLM works, in one minute

1. **Your words are cut into pieces.** The pieces are called tokens. A token can be a word or part of one.
2. **Each piece becomes a list of numbers.** Similar words get similar numbers, like nearby towns on a map.
3. **The pieces look at each other.** This is attention. It's how the model works out what "it" refers to in a sentence.
4. **That step repeats many times.** Each layer improves on the last, like drafts of an essay.
5. **The model guesses the next piece.** It gives every option a percentage and picks one.
6. **It does it all again** until the reply is finished.

The result is *likely* text, which isn't always *true* text. That's why you should check what matters.

## The seven chapters

| | Chapter | What you can do |
|---|---|---|
| 1 | **What is an LLM?** | Feed in sentences and watch a pattern form |
| 2 | **Tokens** | Break up your own text with a real tokenizer |
| 3 | **Embeddings** | Explore words as places in 3D space |
| 4 | **Attention** | Change one word and see "it" switch meaning |
| 5 | **Transformer** | Open up the layers and see what each part does |
| 6 | **Generation** | Write one word at a time and adjust the temperature |
| 7 | **Limits** | See why fluent text isn't always true |

<table>
<tr>
<td width="50%"><img src="docs/images/tokens.jpg" alt="A sentence split into 3D token blocks, with the three pieces of 'Unbelievably' marked in amber"><br><b>Tokens.</b> Text is cut into pieces.</td>
<td width="50%"><img src="docs/images/embeddings.jpg" alt="Words as points in a 3D box, with similar words close together"><br><b>Embeddings.</b> Similar words sit close together.</td>
</tr>
<tr>
<td><img src="docs/images/attention.jpg" alt="Lines of different thickness connecting the word 'it' to other words"><br><b>Attention.</b> Words look at each other for context.</td>
<td><img src="docs/images/transformer.jpg" alt="A four-layer 3D model with one layer highlighted"><br><b>Transformer.</b> The same block, stacked.</td>
</tr>
<tr>
<td><img src="docs/images/generation.jpg" alt="3D columns showing how likely each next word is"><br><b>Generation.</b> One word at a time.</td>
<td><img src="docs/images/limits.jpg" alt="A shattered sphere surrounded by conflicting words"><br><b>Limits.</b> Where the picture breaks.</td>
</tr>
</table>

Each chapter ends with the one thing to remember and a quick check:

![A recap card with an everyday comparison, a map of the journey and a one-question check](docs/images/recap.jpg)

### On a phone

<p align="center">
<img src="docs/images/mobile-network.jpg" alt="The network chapter on a phone" width="30%">
<img src="docs/images/mobile-tokens.jpg" alt="The tokens chapter on a phone" width="30%">
<img src="docs/images/mobile-attention.jpg" alt="The attention chapter on a phone" width="30%">
</p>

## What is real and what is illustrated

The site never passes off an illustration as real model output. Each experiment says which it is.

| Demo | Status |
|---|---|
| Tokenizer | **Real.** `o200k_base`, the one used by GPT-4o |
| Next-word prediction | **Real, but tiny.** A model that counts words in 52 short sentences, trained in your browser |
| Pattern counting | **Real** counts of the sentences you choose |
| Word map | **Illustrated.** Hand-written vectors, with similarity and projection calculated from them |
| Attention weights | **Illustrated.** Hand-written scores, with softmax and masking calculated |
| Transformer | **Illustrated.** A simplified drawing |

No large language model runs on the site, and nothing you type leaves your browser.

## Run it locally

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
git clone https://github.com/Smiruthi13/inside-the-llm.git
cd inside-the-llm
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run build`, then `npm start` | Production build and server |
| `npm test` | Tests for the tokenizer, tiny model, attention and embedding maths |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |

## Publishing

The site is hosted on [Vercel](https://vercel.com). Every push to `main` updates the live site, and other branches get their own preview link.

## How it works

```mermaid
flowchart LR
  A[Scroll] --> B[GSAP ScrollTrigger]
  B --> C[Shared scroll state]
  C --> D[Camera and 3D exhibits]
  E[Experiments] --> F[Zustand store]
  F --> D
```

GSAP pins each chapter and records its scroll progress outside React. The 3D exhibits read that progress on every frame, so scrolling never re-renders the page. There is one WebGL canvas, and only the exhibits near the camera are loaded into it.

```text
src/
  app/                  page, layout, global styles
  data/                 chapter text, glossary, training sentences
  lib/                  tokenizer, tiny model, attention, embeddings
  components/
    scenes/             chapter text and experiments
    three/              canvas, camera and labels
      exhibits/         one 3D exhibit per chapter
    navigation/         header, chapter rail, mobile menu, glossary
tests/                  tests for src/lib
```

To change what a chapter says, edit [`src/data/chapters.ts`](src/data/chapters.ts).

## Made for everyone

- **Reduced motion:** if your device asks for less motion, nothing is pinned or animated and each step shows its finished state.
- **No 3D support:** flat drawings take over and every experiment still works. [See the flat version](https://inside-the-llm-one.vercel.app/?flat).
- **Slower devices:** small screens get fewer particles, and resolution drops if the frame rate does.
- **New to the words:** a built-in glossary explains 21 terms in plain language.

## Built with

[Next.js](https://nextjs.org), [React Three Fiber](https://r3f.docs.pmnd.rs), [Drei](https://drei.docs.pmnd.rs), [GSAP](https://gsap.com) with ScrollTrigger, [Tailwind CSS](https://tailwindcss.com), [Zustand](https://zustand.docs.pmnd.rs), [gpt-tokenizer](https://github.com/niieani/gpt-tokenizer) and the [Mona Sans](https://github.com/github/mona-sans) typeface. All the 3D is built in code.
