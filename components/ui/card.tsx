import type { ComponentPropsWithoutRef } from "react";

type CardProps = ComponentPropsWithoutRef<"article">;

export function Card({ className = "", ...props }: CardProps) {
  return (
    <article
      className={["surface-card", "min-w-0 p-5 sm:p-6", className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
