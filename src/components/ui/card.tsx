import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-card border border-night-600/70 bg-night-800/70 p-5 backdrop-blur-sm",
        className,
      )}
      {...props}
    />
  );
}
