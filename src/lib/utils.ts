import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export function getElapsed(entryTime: string | Date): {
  hours: number;
  minutes: number;
  seconds: number;
  totalMinutes: number;
} {
  const ms = Date.now() - new Date(entryTime).getTime();
  const totalSeconds = Math.floor(ms / 1000);
  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalMinutes: Math.floor(ms / 60000),
  };
}

export function calculateCost(
  entryTime: string | Date,
  ratePerHour: number
): number {
  const ms = Date.now() - new Date(entryTime).getTime();
  const hours = ms / 3600000;
  return Math.max(hours * ratePerHour, ratePerHour / 4); // minimum 15 min charge
}
