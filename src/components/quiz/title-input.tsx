"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n/translate";
import type { MovieSuggestion } from "@/lib/movies/search";
import { cn } from "@/lib/utils";

/** Freitext-Antwort mit Autovervollständigung aus der Filmdatenbank. */
export function TitleInput({ disabled, onSubmit }: { disabled: boolean; onSubmit: (text: string) => void }) {
  const [value, setValue] = useState("");
  const [suggestions, setSuggestions] = useState<MovieSuggestion[]>([]);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  // Fokus ohne Scrollen, damit das Bild sichtbar bleibt.
  useEffect(() => inputRef.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    if (value.trim().length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/movies/search?q=${encodeURIComponent(value)}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : []))
        .then((list: MovieSuggestion[]) => {
          setSuggestions(list);
          setActive(-1);
        })
        .catch(() => undefined);
    }, 150);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value]);

  const visible = value.trim().length >= 2 ? suggestions.slice(0, 5) : [];

  const submit = (text: string) => {
    if (!text.trim() || disabled) return;
    onSubmit(text.trim());
  };

  return (
    <form
      className="relative flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        submit(active >= 0 && visible[active] ? visible[active].titleDe : value);
      }}
    >
      <label className="sr-only" htmlFor={`${listId}-input`}>
        {t("quiz.typeLabel")}
      </label>
      <input
        ref={inputRef}
        id={`${listId}-input`}
        autoComplete="off"
        role="combobox"
        aria-expanded={visible.length > 0}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        disabled={disabled}
        value={value}
        placeholder={t("quiz.typePlaceholder")}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, visible.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, -1));
          }
        }}
        className="min-h-touch w-full rounded-2xl border-2 border-night-600 bg-night-800 px-5 text-lg font-semibold text-ink placeholder:text-ink-muted/60 focus:border-neon-cyan focus:outline-none"
      />
      {visible.length > 0 ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute top-16 z-10 w-full overflow-hidden rounded-2xl border border-night-600 bg-night-900 shadow-glow-cyan"
        >
          {visible.map((m, i) => (
            <li
              key={`${m.titleDe}-${m.year}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                submit(m.titleDe);
              }}
              className={cn(
                "cursor-pointer truncate px-5 py-3 text-base",
                i === active ? "bg-neon-cyan/15 text-neon-cyan" : "hover:bg-night-700",
              )}
            >
              {m.titleDe}
              {m.title !== m.titleDe ? <span className="text-ink-muted"> · {m.title}</span> : null}
              {m.year ? <span className="text-ink-muted"> ({m.year})</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      <Button type="submit" size="lg" disabled={disabled || !value.trim()}>
        {t("quiz.typeSubmit")}
      </Button>
    </form>
  );
}
