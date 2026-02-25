import { ReactNode } from "react";
import clsx from "clsx";

type BadgeProps = {
  children: ReactNode;
  tone?: "neutral" | "brand" | "danger";
};

const toneClasses = {
  neutral: "bg-ink-100 text-ink-700",
  brand: "bg-brand-100 text-brand-900",
  danger: "bg-red-100 text-red-700"
};

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        toneClasses[tone]
      )}
    >
      {children}
    </span>
  );
}
