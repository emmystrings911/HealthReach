/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "../components/Navbar";
import { getCurrentProfile } from "../services/profile.service";
import { getMyConsultations } from "../services/consultation.service";

function statusColor(status: string) {
  switch (status) {
    case "completed":
      return "bg-emerald-100 text-emerald-700";
    case "assigned":
      return "bg-blue-100 text-blue-700";
    case "in_progress":
      return "bg-violet-100 text-violet-700";
    default:
      return "bg-amber-100 text-amber-700";
  }
}

const QUICK_ACTIONS = [
  { href: "/symptom-checker", icon: "🩺", title: "Check symptoms" },
  { href: "/pharmacies", icon: "💊", title: "Find a pharmacy" },
  { href: "/consultation", icon: "👨‍⚕️", title: "New consultation" },
  { href: "/diseases", icon: "📚", title: "Browse conditions" },
];

export default function Dashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [consultations, setConsultations] = useState<any[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const p = await getCurrentProfile();

        if (!active) return;

        if (!p) {
          router.push("/login");
          return;
        }

        setProfile(p);

        const mine = await getMyConsultations();
        if (active) setConsultations(mine);
      } catch (err) {
        console.error("Dashboard load failed:", err);
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, [router]);

  const pending = consultations.filter((c) => c.status === "pending").length;
  const active_ = consultations.filter((c) =>
    ["assigned", "in_progress"].includes(c.status)
  ).length;
  const completed = consultations.filter(
    (c) => c.status === "completed"
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="mx-auto max-w-5xl p-8">
          <div className="flex items-center gap-3 text-slate-500">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-400 border-t-transparent" />
            Loading your dashboard...
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="mx-auto max-w-5xl p-8">
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-700">
            Something went wrong loading your dashboard.{" "}
            <button
              onClick={() => window.location.reload()}
              className="underline"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Compact dark identity strip — deliberately NOT the big blue
          marketing hero used on the landing page, so this reads
          instantly as "your account", not "the homepage". */}
      <div className="bg-slate-900">
        <div className="mx-auto max-w-5xl px-6 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-400">
                {profile.role === "doctor" || profile.role === "admin"
                  ? "Staff account"
                  : "Patient account"}
              </p>
              <h1 className="mt-1 text-2xl font-semibold text-white">
                Hi, {profile.full_name || "there"}
              </h1>
            </div>

            {(profile.role === "doctor" || profile.role === "admin") && (
              <Link
                href="/admin"
                className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-white hover:bg-slate-800"
              >
                Open doctor dashboard →
              </Link>
            )}
          </div>

          {/* Stat strip */}
          <div className="mt-6 grid grid-cols-3 divide-x divide-slate-700 overflow-hidden rounded-lg border border-slate-700">
            <div className="bg-slate-800 px-4 py-3">
              <div className="text-2xl font-semibold text-white">
                {pending}
              </div>
              <div className="text-xs text-slate-400">Pending</div>
            </div>
            <div className="bg-slate-800 px-4 py-3">
              <div className="text-2xl font-semibold text-white">
                {active_}
              </div>
              <div className="text-xs text-slate-400">In progress</div>
            </div>
            <div className="bg-slate-800 px-4 py-3">
              <div className="text-2xl font-semibold text-white">
                {completed}
              </div>
              <div className="text-xs text-slate-400">Completed</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-6 py-8">
        {/* Quick actions — compact icon row, not the marketing-style
            card grid used for "How It Works" on the landing page. */}
        <div className="mb-8 flex flex-wrap gap-3">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 shadow-sm transition hover:border-slate-300 hover:shadow"
            >
              <span>{action.icon}</span>
              {action.title}
            </Link>
          ))}
        </div>

        {/* Consultation list */}
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Your consultations
          </h2>
          {consultations.length > 0 && (
            <span className="text-xs text-slate-400">
              {consultations.length} total
            </span>
          )}
        </div>

        {consultations.length === 0 ? (
          <div className="mt-3 rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
            <div className="mb-2 text-3xl">📋</div>
            You haven&apos;t requested a consultation yet.
            <div className="mt-4">
              <Link
                href="/consultation"
                className="inline-block rounded-lg bg-slate-900 px-5 py-2 text-sm text-white hover:bg-slate-800"
              >
                Request one now
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-3 divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
            {consultations.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-400">
                    {new Date(c.created_at).toLocaleString()}
                  </div>
                  <p className="mt-0.5 truncate text-sm text-slate-700">
                    {c.symptoms}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${statusColor(
                    c.status
                  )}`}
                >
                  {c.status.replace("_", " ")}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
