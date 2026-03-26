"use client";

import { useEffect, useState } from "react";
import { type ParkingSession } from "@/lib/types";
import {
  cn,
  formatCurrency,
  formatTime,
  formatDuration,
  getElapsed,
  calculateCost,
} from "@/lib/utils";

// ── LiveTimer (embedded) ────────────────────────────────────────────────
function LiveTimer({
  entryTime,
  ratePerHour,
}: {
  entryTime: string;
  ratePerHour: number;
}) {
  const [elapsed, setElapsed] = useState(getElapsed(entryTime));
  const [cost, setCost] = useState(calculateCost(entryTime, ratePerHour));

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(getElapsed(entryTime));
      setCost(calculateCost(entryTime, ratePerHour));
    }, 1000);
    return () => clearInterval(id);
  }, [entryTime, ratePerHour]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="flex items-center gap-4">
      <div className="text-center">
        <p className="text-lg font-mono font-bold text-blue-600">
          {pad(elapsed.hours)}:{pad(elapsed.minutes)}:{pad(elapsed.seconds)}
        </p>
        <p className="text-xs text-gray-500">Elapsed</p>
      </div>
      <div className="text-center">
        <p className="text-lg font-bold text-green-600">
          {formatCurrency(cost)}
        </p>
        <p className="text-xs text-gray-500">Running Cost</p>
      </div>
    </div>
  );
}

// ── SessionCard ─────────────────────────────────────────────────────────
interface SessionCardProps {
  session: ParkingSession;
  onUpdate: () => void;
}

export default function SessionCard({ session, onUpdate }: SessionCardProps) {
  const [loading, setLoading] = useState(false);

  async function handleAction(action: "end" | "pay") {
    setLoading(true);
    try {
      await fetch(`/api/sessions/${session.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      onUpdate();
    } catch (error) {
      console.error(`Failed to ${action} session:`, error);
    } finally {
      setLoading(false);
    }
  }

  const isActive = session.status === "active";
  const isCompleted = session.status === "completed";
  const isPaid = session.status === "paid";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      {/* Header: vehicle info + status */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">
            {session.vehicleType === "car" ? "🚗" : "🏍️"}
          </span>
          <div>
            <p className="text-lg font-bold text-gray-900">
              {session.vehicleNumber}
            </p>
            <span
              className={cn(
                "inline-block rounded-full px-2.5 py-0.5 text-xs font-medium",
                session.vehicleType === "car"
                  ? "bg-blue-50 text-blue-700"
                  : "bg-purple-50 text-purple-700"
              )}
            >
              {session.vehicleType === "car" ? "Car" : "Bike"}
            </span>
          </div>
        </div>

        {isPaid && (
          <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
            PAID
          </span>
        )}
      </div>

      {/* Details */}
      <div className="mt-4 space-y-2 text-sm text-gray-600">
        {session.location && (
          <p>
            <span className="font-medium text-gray-700">Location:</span>{" "}
            {session.location}
          </p>
        )}
        <p>
          <span className="font-medium text-gray-700">Entry:</span>{" "}
          {formatTime(session.entryTime)}
        </p>

        {(isCompleted || isPaid) && session.exitTime && (
          <p>
            <span className="font-medium text-gray-700">Exit:</span>{" "}
            {formatTime(session.exitTime)}
          </p>
        )}

        {(isCompleted || isPaid) && session.duration != null && (
          <p>
            <span className="font-medium text-gray-700">Duration:</span>{" "}
            {formatDuration(session.duration)}
          </p>
        )}

        {(isCompleted || isPaid) && session.totalCost != null && (
          <p>
            <span className="font-medium text-gray-700">Total Cost:</span>{" "}
            {formatCurrency(session.totalCost)}
          </p>
        )}
      </div>

      {/* Active: live timer */}
      {isActive && (
        <div className="mt-4">
          <LiveTimer
            entryTime={session.entryTime}
            ratePerHour={session.ratePerHour}
          />
        </div>
      )}

      {/* Action buttons */}
      {isActive && (
        <button
          onClick={() => handleAction("end")}
          disabled={loading}
          className="mt-4 w-full rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
        >
          {loading ? "Ending..." : "End Parking"}
        </button>
      )}

      {isCompleted && (
        <button
          onClick={() => handleAction("pay")}
          disabled={loading}
          className="mt-4 w-full rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Collect Payment"}
        </button>
      )}
    </div>
  );
}
