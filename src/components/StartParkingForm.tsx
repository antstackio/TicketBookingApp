"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type VehicleType = "car" | "bike";

const DEFAULT_RATES: Record<VehicleType, number> = {
  car: 5,
  bike: 2,
};

export default function StartParkingForm() {
  const router = useRouter();
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType>("car");
  const [location, setLocation] = useState("");
  const [ratePerHour, setRatePerHour] = useState(DEFAULT_RATES.car);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleTypeChange(type: VehicleType) {
    setVehicleType(type);
    setRatePerHour(DEFAULT_RATES[type]);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    const trimmed = vehicleNumber.trim();
    if (!trimmed) {
      setError("Vehicle number is required.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleNumber: trimmed.toUpperCase(),
          vehicleType,
          location: location.trim() || undefined,
          ratePerHour,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to create session");
      }

      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Vehicle Number */}
      <div>
        <label
          htmlFor="vehicleNumber"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Vehicle Number
        </label>
        <input
          id="vehicleNumber"
          type="text"
          required
          value={vehicleNumber}
          onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
          placeholder="e.g. ABC 1234"
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm uppercase placeholder:normal-case focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
        />
      </div>

      {/* Vehicle Type */}
      <div>
        <span className="mb-2 block text-sm font-medium text-gray-700">
          Vehicle Type
        </span>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => handleTypeChange("car")}
            className={`flex-1 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-colors ${
              vehicleType === "car"
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            }`}
          >
            Car
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange("bike")}
            className={`flex-1 rounded-lg border-2 px-4 py-3 text-sm font-medium transition-colors ${
              vehicleType === "bike"
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
            }`}
          >
            Bike
          </button>
        </div>
      </div>

      {/* Location */}
      <div>
        <label
          htmlFor="location"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Spot / Location
        </label>
        <input
          id="location"
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g. A1, B3"
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
        />
      </div>

      {/* Rate per Hour */}
      <div>
        <label
          htmlFor="ratePerHour"
          className="mb-1 block text-sm font-medium text-gray-700"
        >
          Rate per Hour ($)
        </label>
        <input
          id="ratePerHour"
          type="number"
          min={0}
          step={0.5}
          value={ratePerHour}
          onChange={(e) => setRatePerHour(parseFloat(e.target.value) || 0)}
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? "Starting..." : "Start Parking"}
        </button>
        <a
          href="/"
          className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
        >
          Cancel
        </a>
      </div>
    </form>
  );
}
