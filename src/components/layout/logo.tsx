import Link from "next/link";

export function Logo() {
  return (
    <Link
      href="/"
      className="font-display text-2xl font-black tracking-tight"
      aria-label="Quizit! Startseite"
    >
      <span className="text-ink">Quiz</span>
      <span className="text-neon-cyan text-glow-cyan">it</span>
      <span className="text-neon-magenta text-glow-magenta">!</span>
    </Link>
  );
}
