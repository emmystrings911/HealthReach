/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "../components/Navbar";

export default function SymptomCheckerPage() {
  const [symptoms, setSymptoms] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [emergency, setEmergency] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const examples = [
    "Fever",
    "Headache",
    "Vomiting",
    "Cough",
    "Body Pain",
    "Fatigue",
  ];

  async function analyzeSymptoms(term?: string) {
    const query = term ?? symptoms;
    if (!query.trim()) return;

    setLoading(true);

    try {
      const response = await fetch("/api/symptom-checker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms: query }),
      });

      const data = await response.json();

      setEmergency(data.emergency);
      setResults(data.results || []);
      setHasSearched(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  function handleExampleClick(item: string) {
    setSymptoms(item);
    analyzeSymptoms(item);
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-4xl p-6">
        <h1 className="mb-2 text-4xl font-bold">Symptom Checker</h1>
        <p className="mb-6 text-gray-600">
          Describe your symptoms and get possible health conditions,
          explained in plain language.
        </p>

        <div className="mb-6 flex flex-wrap gap-2">
          {examples.map((item) => (
            <button
              key={item}
              onClick={() => handleExampleClick(item)}
              className="rounded-full border px-3 py-1 text-sm hover:bg-blue-50"
            >
              {item}
            </button>
          ))}
        </div>

        <textarea
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          rows={5}
          placeholder={"Example:\nFever, headache, body pain, vomiting"}
          className="w-full rounded-xl border p-4"
        />

        <button
          onClick={() => analyzeSymptoms()}
          disabled={loading}
          className="mt-4 rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Analyzing..." : "Check Symptoms"}
        </button>

        {emergency && (
          <div className="mb-6 mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            🚨 These symptoms may require urgent medical attention.
            <div className="mt-3">
              <a
                href="tel:112"
                className="inline-block rounded-lg bg-red-600 px-4 py-2 text-white"
              >
                Call Emergency
              </a>
            </div>
          </div>
        )}

        <div className="mt-8 space-y-4">
          {hasSearched && !loading && results.length === 0 && (
            <div className="rounded-xl border border-dashed bg-white p-8 text-center text-gray-500">
              <div className="mb-2 text-3xl">🤔</div>
              We couldn&apos;t match those symptoms to anything in our
              database yet.
              <p className="mt-2 text-sm">
                Try a single, simpler term (e.g. &quot;fever&quot; instead of
                a full sentence), or{" "}
                <Link href="/consultation" className="text-blue-600 underline">
                  request a consultation
                </Link>{" "}
                for personalized guidance.
              </p>
            </div>
          )}

          {results.map((item) => (
            <div key={item.slug} className="rounded-xl border p-4">
              <div className="flex justify-between">
                <h3 className="font-bold">{item.name}</h3>
                <span>{item.confidence}%</span>
              </div>

              <p className="mt-2 text-sm text-gray-600">{item.reason}</p>

              <div className="mt-4 flex gap-2">
                <Link
                  href={`/diseases/${item.slug}`}
                  className="rounded bg-blue-600 px-3 py-2 text-sm text-white"
                >
                  Learn More
                </Link>
                <Link
                  href="/pharmacies"
                  className="rounded border px-3 py-2 text-sm"
                >
                  Find Pharmacy
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
