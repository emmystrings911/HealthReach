/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { getCurrentProfile } from "../services/profile.service";
import {
  getConsultations,
  updateConsultationStatus,
} from "../services/consultation.service";

function urgencyColor(urgency: string) {
  switch (urgency) {
    case "high":
      return "bg-red-100 text-red-700";
    case "medium":
      return "bg-amber-100 text-amber-700";
    default:
      return "bg-green-100 text-green-700";
  }
}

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

export default function AdminPage() {
  const router = useRouter();

  // "checking" = verifying access, "denied" = not staff, "ok" = staff
  const [authState, setAuthState] = useState<"checking" | "denied" | "ok">(
    "checking"
  );

  const [consultations, setConsultations] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  // ---- Access control -------------------------------------------------
  // This check is a UX convenience (redirect + friendly message), NOT
  // the real security boundary — that's enforced by the "staff can
  // read/update all consultations" RLS policies in schema.sql, which
  // check the caller's role server-side regardless of what this page
  // does. Even if someone bypassed this check, getConsultations() and
  // updateConsultationStatus() below would return nothing for them.
  useEffect(() => {
    let active = true;

    getCurrentProfile().then((profile) => {
      if (!active) return;

      if (!profile) {
        router.push("/login");
        return;
      }

      if (profile.role !== "doctor" && profile.role !== "admin") {
        setAuthState("denied");
        return;
      }

      setAuthState("ok");
    });

    return () => {
      active = false;
    };
  }, [router]);

  async function loadData() {
    try {
      const data = await getConsultations();
      setConsultations(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authState === "ok") loadData();
  }, [authState]);

  const filtered = consultations.filter((c) => {
    const matchesSearch = c.full_name
      ?.toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    const matchesUrgency =
      urgencyFilter === "all" || c.urgency === urgencyFilter;
    return matchesSearch && matchesStatus && matchesUrgency;
  });

  const pending = consultations.filter((c) => c.status === "pending").length;
  const assigned = consultations.filter(
    (c) => c.status === "assigned"
  ).length;
  const completed = consultations.filter(
    (c) => c.status === "completed"
  ).length;

  if (authState === "checking") {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-7xl p-8 text-gray-500">
          Checking access...
        </div>
      </div>
    );
  }

  if (authState === "denied") {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="mx-auto max-w-2xl p-8">
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <div className="mb-2 text-3xl">🔒</div>
            <h1 className="text-lg font-semibold text-red-700">
              Staff access only
            </h1>
            <p className="mt-2 text-sm text-red-600">
              This page is restricted to doctor and admin accounts.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-7xl p-8">
        <h1 className="mb-2 text-3xl font-bold">Doctor Dashboard</h1>
        <p className="mb-8 text-gray-600">
          Manage telemedicine consultation requests.
        </p>

        {/* Statistics */}
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <div className="text-sm text-amber-700">Pending</div>
            <div className="mt-2 text-3xl font-bold text-amber-800">
              {pending}
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">
            <div className="text-sm text-blue-700">Assigned</div>
            <div className="mt-2 text-3xl font-bold text-blue-800">
              {assigned}
            </div>
          </div>

          <div className="rounded-2xl border border-green-200 bg-green-50 p-5">
            <div className="text-sm text-green-700">Completed</div>
            <div className="mt-2 text-3xl font-bold text-green-800">
              {completed}
            </div>
          </div>

          <div className="rounded-2xl border border-purple-200 bg-purple-50 p-5">
            <div className="text-sm text-purple-700">Total Cases</div>
            <div className="mt-2 text-3xl font-bold text-purple-800">
              {consultations.length}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8 rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold">Filters</h2>
          <div className="flex flex-col gap-3 md:flex-row">
            <input
              type="text"
              placeholder="Search patient..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 rounded-lg border p-3"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border p-3"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="assigned">Assigned</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value)}
              className="rounded-lg border p-3"
            >
              <option value="all">All Urgency</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>

        <div className="mb-6 flex gap-3">
          <button
            onClick={() => setStatusFilter("pending")}
            className="rounded-lg border px-4 py-2"
          >
            Pending
          </button>
          <button
            onClick={() => setUrgencyFilter("high")}
            className="rounded-lg border px-4 py-2"
          >
            High Priority
          </button>
          <button
            onClick={() => {
              setStatusFilter("all");
              setUrgencyFilter("all");
            }}
            className="rounded-lg border px-4 py-2"
          >
            Reset
          </button>
        </div>

        {/* Consultation List */}
        {loading ? (
          <div className="text-center text-gray-500">
            Loading consultations...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-lg border p-8 text-center text-gray-500">
            No consultations found.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border bg-white p-6 shadow-sm transition hover:border-blue-200 hover:shadow-lg"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row">
                  <div>
                    <h3 className="text-lg font-bold">{c.full_name}</h3>
                    <div className="text-xs text-gray-400">
                      {new Date(c.created_at).toLocaleString()}
                    </div>
                    <p className="text-sm text-gray-500">{c.phone}</p>
                    {c.age && (
                      <p className="text-sm text-gray-500">Age: {c.age}</p>
                    )}
                    <p className="mt-3">{c.symptoms}</p>
                  </div>

                  <div className="min-w-[220px]">
                    <div className="mb-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${urgencyColor(
                          c.urgency
                        )}`}
                      >
                        {c.urgency.toUpperCase()}
                      </span>
                    </div>

                    <div className="mb-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${statusColor(
                          c.status
                        )}`}
                      >
                        {c.status.replace("_", " ")}
                      </span>
                    </div>

                    <select
                      className="w-full rounded border p-2"
                      value={c.status}
                      onChange={async (e) => {
                        await updateConsultationStatus(c.id, e.target.value);
                        loadData();
                      }}
                    >
                      <option value="pending">Pending</option>
                      <option value="assigned">Assigned</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
