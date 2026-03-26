"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { ParkingSession } from "@/lib/types";
import {
  formatCurrency,
  formatDate,
  formatTime,
  formatDuration,
} from "@/lib/utils";
import LiveTimer from "@/components/LiveTimer";

export default function SessionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<ParkingSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchSession = useCallback(async () => {
    try {
      const res = await fetch(`/api/sessions/${id}`);
      if (!res.ok) throw new Error("Failed to fetch session");
      const data = await res.json();
      setSession(data);
    } catch {
      setSession(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchSession();
  }, [fetchSession]);

  async function handleAction(action: "end" | "pay") {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/sessions/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error("Action failed");
      await fetchSession();
    } catch {
      // silently handle
    } finally {
      setActionLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-gray-500">Loading session...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
        <div className="text-gray-500">Session not found.</div>
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      {/* Active Session */}
      {session.status === "active" && (
        <div className="space-y-8">
          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <div className="mb-6 text-center">
              <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-green-700">
                Active
              </span>
            </div>

            <LiveTimer
              entryTime={session.entryTime}
              ratePerHour={session.ratePerHour}
            />

            <div className="mt-8 space-y-3 border-t border-gray-100 pt-6">
              <DetailRow label="Vehicle" value={session.vehicleNumber} />
              <DetailRow
                label="Type"
                value={session.vehicleType === "car" ? "Car" : "Bike"}
              />
              {session.location && (
                <DetailRow label="Spot" value={session.location} />
              )}
              <DetailRow
                label="Rate"
                value={`${formatCurrency(session.ratePerHour)} / hr`}
              />
              <DetailRow
                label="Entry"
                value={`${formatDate(session.entryTime)} ${formatTime(session.entryTime)}`}
              />
            </div>
          </div>

          <button
            onClick={() => handleAction("end")}
            disabled={actionLoading}
            className="w-full rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
          >
            {actionLoading ? "Ending..." : "End Parking"}
          </button>
        </div>
      )}

      {/* Completed Session — awaiting payment */}
      {session.status === "completed" && (
        <div className="space-y-8">
          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <div className="mb-6 text-center">
              <span className="inline-block rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-yellow-700">
                Payment Due
              </span>
            </div>

            <div className="mb-6 text-center">
              <div className="text-3xl font-bold text-gray-900">
                {formatCurrency(session.totalCost ?? 0)}
              </div>
              <div className="mt-1 text-sm text-gray-500">Total Amount</div>
            </div>

            <div className="space-y-3 border-t border-gray-100 pt-6">
              <DetailRow label="Vehicle" value={session.vehicleNumber} />
              <DetailRow
                label="Type"
                value={session.vehicleType === "car" ? "Car" : "Bike"}
              />
              {session.location && (
                <DetailRow label="Spot" value={session.location} />
              )}
              <DetailRow
                label="Entry"
                value={`${formatDate(session.entryTime)} ${formatTime(session.entryTime)}`}
              />
              <DetailRow
                label="Exit"
                value={
                  session.exitTime
                    ? `${formatDate(session.exitTime)} ${formatTime(session.exitTime)}`
                    : "-"
                }
              />
              <DetailRow
                label="Duration"
                value={
                  session.duration != null
                    ? formatDuration(session.duration)
                    : "-"
                }
              />
              <DetailRow
                label="Rate"
                value={`${formatCurrency(session.ratePerHour)} / hr`}
              />
            </div>
          </div>

          <button
            onClick={() => handleAction("pay")}
            disabled={actionLoading}
            className="w-full rounded-lg bg-green-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-green-700 disabled:opacity-50"
          >
            {actionLoading ? "Processing..." : "Collect Payment"}
          </button>
        </div>
      )}

      {/* Paid Session */}
      {session.status === "paid" && (
        <div className="space-y-8">
          <div className="relative rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            {/* PAID stamp */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="rotate-[-15deg] rounded-xl border-4 border-green-500 px-6 py-2 text-4xl font-extrabold uppercase tracking-widest text-green-500 opacity-20">
                Paid
              </div>
            </div>

            <div className="relative">
              <div className="mb-6 text-center">
                <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-green-700">
                  Paid
                </span>
              </div>

              <div className="mb-6 text-center">
                <div className="text-3xl font-bold text-gray-900">
                  {formatCurrency(session.totalCost ?? 0)}
                </div>
                <div className="mt-1 text-sm text-gray-500">Total Paid</div>
              </div>

              <div className="space-y-3 border-t border-gray-100 pt-6">
                <DetailRow label="Vehicle" value={session.vehicleNumber} />
                <DetailRow
                  label="Type"
                  value={session.vehicleType === "car" ? "Car" : "Bike"}
                />
                {session.location && (
                  <DetailRow label="Spot" value={session.location} />
                )}
                <DetailRow
                  label="Entry"
                  value={`${formatDate(session.entryTime)} ${formatTime(session.entryTime)}`}
                />
                <DetailRow
                  label="Exit"
                  value={
                    session.exitTime
                      ? `${formatDate(session.exitTime)} ${formatTime(session.exitTime)}`
                      : "-"
                  }
                />
                <DetailRow
                  label="Duration"
                  value={
                    session.duration != null
                      ? formatDuration(session.duration)
                      : "-"
                  }
                />
                <DetailRow
                  label="Rate"
                  value={`${formatCurrency(session.ratePerHour)} / hr`}
                />
              </div>
            </div>
          </div>

          <Link
            href="/"
            className="block w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
          >
            Back to Dashboard
          </Link>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900">{value}</span>
    </div>
  );
}
