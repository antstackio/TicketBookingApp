"use client";

import { type DashboardStats } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface StatsCardsProps {
  stats: DashboardStats;
}

const cards = [
  {
    label: "Total Active",
    key: "totalActive" as const,
    color: "text-blue-600",
    bg: "bg-blue-50",
    format: false,
  },
  {
    label: "Cars Parked",
    key: "activeCars" as const,
    color: "text-slate-600",
    bg: "bg-slate-50",
    format: false,
  },
  {
    label: "Bikes Parked",
    key: "activeBikes" as const,
    color: "text-slate-600",
    bg: "bg-slate-50",
    format: false,
  },
  {
    label: "Completed Today",
    key: "completedToday" as const,
    color: "text-amber-600",
    bg: "bg-amber-50",
    format: false,
  },
  {
    label: "Today's Revenue",
    key: "todayRevenue" as const,
    color: "text-green-600",
    bg: "bg-green-50",
    format: true,
  },
  {
    label: "Total Revenue",
    key: "totalRevenue" as const,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    format: true,
  },
];

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.key}
          className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <p className="text-sm font-medium text-gray-500">{card.label}</p>
          <p className={`mt-2 text-2xl font-bold ${card.color}`}>
            {card.format
              ? formatCurrency(stats[card.key])
              : stats[card.key]}
          </p>
          <div className={`mt-3 h-1 w-12 rounded-full ${card.bg}`} />
        </div>
      ))}
    </div>
  );
}
