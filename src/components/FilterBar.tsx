"use client";

import { cn } from "@/lib/utils";

interface FilterBarProps {
  status: string;
  onStatusChange: (status: string) => void;
}

const tabs = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
  { label: "Paid", value: "paid" },
];

export default function FilterBar({ status, onStatusChange }: FilterBarProps) {
  return (
    <div className="flex gap-2">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onStatusChange(tab.value)}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium transition-colors",
            status === tab.value
              ? "bg-blue-600 text-white shadow-sm"
              : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
