"use client";
import type { ReactNode } from "react";
import { useLab } from "@/lib/store";

/** An inline technical word that opens its glossary entry. */
export function Term({ name, children }: { name: string; children: ReactNode }) {
  const set = useLab((s) => s.set);
  return (
    <button type="button" className="font-semibold text-text underline decoration-cyan decoration-dotted underline-offset-4" onClick={() => set({ glossary: name })}>
      {children}
    </button>
  );
}
