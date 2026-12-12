"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { t } from "@/i18n/translate";
import { cn } from "@/lib/utils";

type Props = {
  stageUrls: string[];
  stageIntervalMs: number;
  /** Nach der Antwort: sofort das scharfe Bild zeigen */
  revealed: boolean;
};

/** Holt ein Bild. Antwortet der Server mit 425 (zu früh), wird kurz gewartet und neu versucht. */
async function fetchStage(url: string, signal: AbortSignal): Promise<string | null> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const response = await fetch(url, { signal, cache: "no-store" });
    if (response.ok) return URL.createObjectURL(await response.blob());
    if (response.status !== 425) return null;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  return null;
}

/**
 * Zeigt das Bild Stufe für Stufe. Jede Stufe wird erst zu ihrer Zeit geladen,
 * weil der Server sie vorher nicht herausgibt.
 */
export function PixelReveal({ stageUrls, stageIntervalMs, revealed }: Props) {
  const [targetStage, setTargetStage] = useState(1);
  const [shown, setShown] = useState<{ stage: number; src: string } | null>(null);
  const objectUrls = useRef<string[]>([]);

  // Stufen-Takt
  useEffect(() => {
    if (revealed) return;
    const started = performance.now();
    const timer = setInterval(() => {
      const stage = Math.min(
        stageUrls.length,
        Math.floor((performance.now() - started) / stageIntervalMs) + 1,
      );
      setTargetStage((current) => Math.max(current, stage));
    }, 200);
    return () => clearInterval(timer);
  }, [revealed, stageIntervalMs, stageUrls.length]);

  const wanted = revealed ? stageUrls.length : targetStage;

  // Gewünschte Stufe laden
  useEffect(() => {
    const controller = new AbortController();
    fetchStage(stageUrls[wanted - 1], controller.signal)
      .then((src) => {
        if (!src) return;
        objectUrls.current.push(src);
        setShown((current) => (current && current.stage > wanted ? current : { stage: wanted, src }));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [wanted, stageUrls]);

  useEffect(() => {
    const urls = objectUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  return (
    <figure className="flex flex-col gap-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-card border border-night-600 bg-night-900 shadow-glow-cyan">
        <AnimatePresence initial={false}>
          {shown ? (
            <motion.img
              key={shown.src}
              src={shown.src}
              alt={t("quiz.pixelAlt", { stage: shown.stage, total: stageUrls.length })}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className={cn(
                "absolute inset-0 size-full object-cover",
                shown.stage < stageUrls.length && "[image-rendering:pixelated]",
              )}
              data-testid="pixel-image"
              data-stage={shown.stage}
            />
          ) : (
            <div className="absolute inset-0 animate-pulse bg-night-800" />
          )}
        </AnimatePresence>
      </div>
      <figcaption className="flex items-center justify-between text-xs text-ink-muted">
        <span>{t("quiz.pixelStage", { stage: shown?.stage ?? 1, total: stageUrls.length })}</span>
        <span className="flex gap-1.5" aria-hidden>
          {stageUrls.map((_, i) => (
            <span
              key={i}
              className={cn(
                "size-2 rounded-full",
                i < (shown?.stage ?? 0) ? "bg-neon-magenta shadow-glow-magenta" : "bg-night-600",
              )}
            />
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
