"use client";

import { useEffect, useRef, useState } from "react";
import { t } from "@/i18n/translate";
import { cn } from "@/lib/utils";

/**
 * Sichtbarer Countdown. Nur Anzeige: Die verbindliche Zeitmessung passiert auf dem Server.
 * Wird pro Frage neu gemountet (key = Frage-ID).
 */
export function QuizTimer({
  durationMs,
  running,
  onExpire,
}: {
  durationMs: number;
  running: boolean;
  onExpire: () => void;
}) {
  const [remaining, setRemaining] = useState(durationMs);
  const deadline = useRef<number | null>(null);
  const expireRef = useRef(onExpire);

  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    if (!running) return;
    deadline.current ??= performance.now() + durationMs;
    let frame = 0;
    const tick = () => {
      const left = Math.max(0, (deadline.current ?? 0) - performance.now());
      setRemaining(left);
      if (left <= 0) {
        expireRef.current();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, durationMs]);

  const ratio = remaining / durationMs;
  const seconds = Math.ceil(remaining / 1000);
  const urgent = ratio < 0.3;

  return (
    <div className="flex items-center gap-3">
      <div
        className="h-3 flex-1 overflow-hidden rounded-full bg-night-700"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={durationMs / 1000}
        aria-valuenow={seconds}
        aria-valuetext={t("quiz.secondsLeft", { seconds })}
      >
        <div
          className={cn(
            "h-full rounded-full",
            urgent ? "bg-wrong shadow-[0_0_12px_rgb(255_59_92/0.8)]" : "bg-neon-cyan shadow-glow-cyan",
          )}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      <span
        className={cn("w-8 text-right font-display text-lg font-bold tabular-nums", urgent && "text-wrong")}
        aria-hidden
      >
        {seconds}
      </span>
    </div>
  );
}
