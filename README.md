# Quizit! – Das Film-Quiz

Mobile-first Quiz-Website für Filmfans (CH/DE/AT). Next.js (App Router) + TypeScript + Tailwind + Supabase.

## Start

```bash
pnpm install
cp .env.example .env.local   # Supabase-Werte eintragen (optional, ohne läuft die App als Gast)
pnpm dev                      # http://localhost:3000
```

## Befehle

| Befehl                                             | Zweck                                                                  |
| -------------------------------------------------- | ---------------------------------------------------------------------- |
| `pnpm dev`                                         | Entwicklungsserver                                                     |
| `pnpm build` / `pnpm start`                        | Produktions-Build und -Server                                          |
| `pnpm lint`, `pnpm typecheck`, `pnpm format:check` | Codequalität                                                           |
| `pnpm test`                                        | Unit-Tests (Vitest)                                                    |
| `pnpm test:e2e`                                    | E2E-Tests (Playwright, mobil 375 px und Desktop; braucht `pnpm build`) |
| `pnpm test:db`                                     | Migrationen + RLS-Prüfungen gegen Postgres in Docker                   |

## Struktur

- `src/app` – Seiten (deutsche Routen: `/kategorien`, `/quiz`, `/rangliste` …)
- `src/components` – Layout und UI-Bausteine (Neon-Design)
- `src/i18n` – Texte (`de-CH` Standard, `en` vorbereitet). Keine Texte fest im Code, kein ß.
- `src/lib/supabase` – Supabase-Clients für Browser, Server und Proxy
- `supabase/migrations` – Datenbankschema mit Row Level Security
- `src/app/globals.css` – Design-Tokens (Farben, Glow, Touch-Grössen)

## Supabase einrichten

1. Projekt in einer EU-Region anlegen.
2. URL und Publishable Key in `.env.local` eintragen.
3. Migrationen anwenden: `supabase link` und `supabase db push` (Supabase CLI).

## Quellen

Filmdaten über die TMDB-API (nicht-kommerzielle Nutzung, Quellenhinweis im Footer).
