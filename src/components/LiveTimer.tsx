"use client";

import { useState, useEffect } from "react";
import { getElapsed, calculateCost, formatCurrency } from "@/lib/utils";

interface LiveTimerProps {
  entryTime: string;
  ratePerHour: number;
}

export default function LiveTimer({ entryTime, ratePerHour }: LiveTimerProps) {
  const [elapsed, setElapsed] = useState(getElapsed(entryTime));
  const [cost, setCost] = useState(calculateCost(entryTime, ratePerHour));

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(getElapsed(entryTime));
      setCost(calculateCost(entryTime, ratePerHour));
    }, 1000);

    return () => clearInterval(interval);
  }, [entryTime, ratePerHour]);

  const pad = (n: number) => n.toString().padStart(2, "0");

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="font-mono text-5xl font-bold tracking-wider text-gray-900">
        {pad(elapsed.hours)}:{pad(elapsed.minutes)}:{pad(elapsed.seconds)}
      </div>
      <div className="text-2xl font-semibold text-blue-600">
        {formatCurrency(cost)}
      </div>
    </div>
  );
}
