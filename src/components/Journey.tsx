"use client";
import { useRef } from "react";
import { Glossary } from "./navigation/Glossary";
import { Navigation } from "./navigation/Navigation";
import { AttentionScene } from "./scenes/AttentionScene";
import { EmbeddingsScene } from "./scenes/EmbeddingsScene";
import { GenerationScene } from "./scenes/GenerationScene";
import { IntroductionScene } from "./scenes/IntroductionScene";
import { LimitationsScene } from "./scenes/LimitationsScene";
import { Outro } from "./scenes/Outro";
import { TokenizationScene } from "./scenes/TokenizationScene";
import { TransformerScene } from "./scenes/TransformerScene";
import { Stage } from "./three/Stage";

export function Journey() {
  const root = useRef<HTMLDivElement>(null);
  return (
    <div ref={root} className="journey">
      <Stage eventSource={root} />
      <div className="scrim" aria-hidden />
      <Navigation />
      <main>
        <IntroductionScene />
        <TokenizationScene />
        <EmbeddingsScene />
        <AttentionScene />
        <TransformerScene />
        <GenerationScene />
        <LimitationsScene />
        <Outro />
      </main>
      <Glossary />
      <div id="veil" className="pointer-events-none invisible fixed inset-0 z-20 bg-ink opacity-0" aria-hidden />
    </div>
  );
}
