"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode, type RefObject } from "react";
import { stage } from "@/lib/stage";
import { useLab } from "@/lib/store";
import { FlatExhibit } from "./FlatExhibit";

const loadExperience = () => import("./Experience");
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** The 3D code is a large download, so a dropped connection gets two more tries before the flat fallback. */
const Experience = dynamic(
  () => loadExperience().catch(() => pause(1000).then(loadExperience)).catch(() => pause(3000).then(loadExperience)),
  { ssr: false },
);

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error("The 3D exhibit failed; showing flat drawings instead.", error);
    useLab.getState().set({ webgl: false });
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  if (new URLSearchParams(window.location.search).has("flat")) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/** Dragging empty space turns the current exhibit; it eases back when released. */
function usePointer() {
  useEffect(() => {
    let last: { x: number; y: number } | null = null;
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest("[data-ui], a, button, input, dialog")) return;
      last = { x: e.clientX, y: e.clientY };
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !stage.reduced) {
        stage.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        stage.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      }
      if (!last) return;
      document.body.classList.add("dragging");
      stage.drag.x = Math.max(-1.5, Math.min(1.5, stage.drag.x - (e.clientX - last.x) * 0.006));
      if (e.pointerType === "mouse") stage.drag.y = Math.max(-0.7, Math.min(0.7, stage.drag.y + (e.clientY - last.y) * 0.004));
      last = { x: e.clientX, y: e.clientY };
    };
    const up = () => {
      last = null;
      document.body.classList.remove("dragging");
    };
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      up();
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);
}

export function Stage({ eventSource }: { eventSource: RefObject<HTMLElement | null> }) {
  const webgl = useLab((s) => s.webgl);
  const sceneReady = useLab((s) => s.sceneReady);
  const [fontsReady, setFontsReady] = useState(false);
  usePointer();

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => { stage.reduced = media.matches; };
    sync();
    media.addEventListener("change", sync);
    useLab.getState().set({ webgl: hasWebGL() });
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-mona");
    // The 3D labels are drawn with the page font, so wait for it.
    Promise.allSettled([document.fonts.load(`600 80px ${family}`), document.fonts.load(`700 80px ${family}`)]).then(() => setFontsReady(true));
    return () => media.removeEventListener("change", sync);
  }, []);

  if (webgl === false) return <FlatExhibit />;
  return (
    <div className="fixed inset-0" aria-hidden>
      <div className={`h-full transition-opacity duration-1000 ${sceneReady ? "opacity-100" : "opacity-0"}`}>
        {webgl && fontsReady && (
          <Boundary>
            <Experience eventSource={eventSource} />
          </Boundary>
        )}
      </div>
      {!sceneReady && (
        <div className="breathe absolute left-1/2 top-[28%] size-24 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#4fe3ff_0%,#3d6bff_35%,transparent_70%)] min-[900px]:left-[72%] min-[900px]:top-[44%]" />
      )}
    </div>
  );
}
