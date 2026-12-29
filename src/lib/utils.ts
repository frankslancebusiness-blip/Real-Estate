import type { CSSProperties } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

declare module "react" {
  interface CSSProperties {
    "--slider-progress"?: string;
  }
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function rangeProgressStyle(value: number, min: number, max: number): CSSProperties {
  const pct = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return { "--slider-progress": `${Math.min(100, Math.max(0, pct))}%` };
}
