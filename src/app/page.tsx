"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { type ParkingSession, type DashboardStats } from "@/lib/types";
import StatsCards from "@/components/StatsCards";
import FilterBar from "@/components/FilterBar";
import SessionCard from "@/components/SessionCard";

export default function DashboardPage() {
  const [sessions, setSessions] = useState<ParkingSession[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalActive: 0,
    activeCars: 0,
    activeBikes: 0,
    completedToday: 0,
    todayRevenue: 0,
    totalRevenue: 0,
  });
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);

      const res = await fetch(`/api/sessions?${params.toString()}`);
      const data = await res.json();
      setSessions(data.sessions);
      setStats(data.stats);
    } catch (error) {
      console.error("Failed to fetch sessions:", error);
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Sort: active sessions first, then completed, then paid
  const sortedSessions = [...sessions].sort((a, b) => {
    const order = { active: 0, completed: 1, paid: 2 };
    return order[a.status] - order[b.status];
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ParkEasy</h1>
          <p className="mt-1 text-gray-500">Parking Lot Management</p>
        </div>
        <Link
          href="/sessions/new"
          className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:outline-none"
        >
          Start Parking
        </Link>
      </div>

      <div className="space-y-6">
        {/* Stats */}
        <StatsCards stats={stats} />

        {/* Filter */}
        <FilterBar status={status} onStatusChange={setStatus} />

        {/* Sessions */}
        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-gray-200 bg-white p-12 shadow-sm">
            <p className="text-gray-500">Loading sessions...</p>
          </div>
        ) : sortedSessions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-12 shadow-sm">
            <p className="text-lg font-medium text-gray-900">
              No vehicles parked yet
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Start a new parking session to get going.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sortedSessions.map((session) => (
              <SessionCard
                key={session.id}
                session={session}
                onUpdate={fetchData}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
