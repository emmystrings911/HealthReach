/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function statusColor(status: string) {
  switch (status) {
    case "completed":
      return "bg-green-100 text-green-700";
    case "assigned":
      return "bg-blue-100 text-blue-700";
    case "in_progress":
      return "bg-purple-100 text-purple-700";
    default:
      return "bg-amber-100 text-amber-700";
  }
}

function StatusChecker() {
  const searchParams = useSearchParams();

  const [id, setId] = useState(searchParams.get("id") || "");
  const [result, setResult] = useState<any>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);

  async function checkStatus() {
    if (!id.trim()) return;

    setLoading(true);
    setResult(null);
    setNotFound(false);

    try {
      const response = await fetch("/api/consultation-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      // The API correctly returns a 404 + { error } when the id doesn't
      // match anything — the old version rendered that response as if
      // it were a real consultation (blank status/urgency/type).
      if (!response.ok || data?.error) {
        setNotFound(true);
        return;
      }

      setResult(data);
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }

  // Auto-check when arriving with ?id=... from the consultation
  // confirmation page.
  useEffect(() => {
    if (searchParams.get("id")) checkStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="mb-6 text-3xl font-bold">Track Consultation</h1>

      <div className="flex gap-2">
        <input
          value={id}
          onChange={(e) => setId(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") checkStatus();
          }}
          placeholder="Reference ID"
          className="flex-1 rounded border p-3"
        />

        <button
          onClick={checkStatus}
          disabled={loading}
          className="rounded bg-blue-600 px-5 text-white disabled:opacity-50"
        >
          {loading ? "Checking..." : "Check"}
        </button>
      </div>

      {notFound && (
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-800">
          We couldn&apos;t find a consultation with that reference ID.
          Double-check the ID and try again.
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-lg border bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Status</h2>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(
                result.status
              )}`}
            >
              {result.status?.replace("_", " ")}
            </span>
          </div>

          <p className="mt-3 text-sm text-gray-600">
            Urgency: <span className="font-medium">{result.urgency}</span>
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Type:{" "}
            <span className="font-medium">{result.consultation_type}</span>
          </p>
        </div>
      )}
    </main>
  );
}

export default function ConsultationStatusPage() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-500">Loading...</div>}>
      <StatusChecker />
    </Suspense>
  );
}
