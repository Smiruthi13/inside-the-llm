import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CHAPTERS } from "@/data/chapters";
import { stage } from "./stage";

/** Fades to dark, jumps to a chapter, and fades back in. */
export function goToChapter(index: number) {
  const section = document.getElementById(CHAPTERS[index].id);
  if (!section) return;
  const jump = () => {
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY, behavior: "instant" });
    ScrollTrigger.update();
    stage.snap = true;
    section.focus({ preventScroll: true });
  };
  if (stage.reduced) return jump();
  gsap.killTweensOf("#veil");
  gsap
    .timeline()
    .to("#veil", { autoAlpha: 1, duration: 0.3, ease: "power2.in" })
    .add(jump)
    // Held long enough for the scrubbed captions to catch up unseen.
    .to("#veil", { autoAlpha: 0, duration: 0.6, ease: "power2.out" }, "+=0.7");
}
