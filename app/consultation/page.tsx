"use client";

import { useState } from "react";
import Link from "next/link";
import { createConsultation } from "../services/consultation.service";

export default function ConsultationPage() {
  const [loading, setLoading] = useState(false);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    age: "",
    symptoms: "",
    urgency: "medium",
    consultation_type: "chat",
    preferred_time: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const dangerWords = [
      "chest pain",
      "difficulty breathing",
      "unconscious",
      "seizure",
      "stroke",
    ];

    const emergency = dangerWords.some((word) =>
      form.symptoms.toLowerCase().includes(word)
    );

    if (emergency) {
      alert(
        "🚨 Emergency symptoms detected. Please seek immediate medical attention or call emergency services."
      );
      return;
    }

    try {
      setLoading(true);

      const result = await createConsultation({
        ...form,
        age: form.age ? Number(form.age) : undefined,
      });

      setReferenceId(result?.[0]?.id || null);

      setForm({
        full_name: "",
        phone: "",
        age: "",
        symptoms: "",
        urgency: "medium",
        consultation_type: "chat",
        preferred_time: "",
      });
    } catch (error) {
      console.error(error);
      alert("Failed to submit consultation request.");
    } finally {
      setLoading(false);
    }
  };

  // Show a real confirmation screen instead of stacked alert() popups,
  // with an actual working link to track the request (the old version
  // had a <Link> sitting in the middle of the function body, which
  // never rendered anything).
  if (referenceId) {
    return (
      <main className="mx-auto max-w-2xl p-8">
        <div className="rounded-xl border border-green-200 bg-green-50 p-6 text-center">
          <div className="mb-2 text-4xl">✅</div>
          <h1 className="text-2xl font-bold text-green-800">
            Consultation request submitted
          </h1>
          <p className="mt-2 text-green-700">
            A healthcare professional will review your request shortly.
          </p>

          <div className="mx-auto mt-4 max-w-sm rounded-lg bg-white p-4">
            <p className="text-xs uppercase tracking-wide text-gray-400">
              Reference ID
            </p>
            <p className="mt-1 select-all font-mono text-sm text-gray-800">
              {referenceId}
            </p>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Save this ID — you&apos;ll need it to check your status.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/consultation/status?id=${referenceId}`}
              className="rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
            >
              Track this consultation
            </Link>
            <button
              onClick={() => setReferenceId(null)}
              className="rounded-lg border bg-white px-5 py-3 hover:bg-gray-50"
            >
              Submit another request
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl p-8">
      {/* Hero */}
      <div className="mb-8 rounded-xl bg-blue-50 p-6">
        <h1 className="text-3xl font-bold">Online Medical Consultation</h1>
        <p className="mt-2 text-gray-600">
          Describe your symptoms and request assistance from a healthcare
          professional.
        </p>
      </div>

      {/* Emergency Notice */}
      <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4">
        <h2 className="font-semibold text-red-700">🚨 Emergency Warning</h2>
        <p className="mt-2 text-sm text-red-600">
          If someone is unconscious, experiencing severe breathing
          difficulties, heavy bleeding, seizures, or chest pain, seek
          emergency medical assistance immediately.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl bg-white p-6 shadow-sm"
      >
        <input
          type="text"
          placeholder="Full Name"
          className="w-full rounded border p-3"
          value={form.full_name}
          onChange={(e) =>
            setForm({ ...form, full_name: e.target.value })
          }
          required
        />

        <input
          type="tel"
          placeholder="Phone Number"
          className="w-full rounded border p-3"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          required
        />

        <input
          type="number"
          placeholder="Age"
          className="w-full rounded border p-3"
          value={form.age}
          onChange={(e) => setForm({ ...form, age: e.target.value })}
        />

        <textarea
          rows={5}
          placeholder="Describe your symptoms in detail..."
          className="w-full rounded border p-3"
          value={form.symptoms}
          onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
          required
        />

        <select
          className="w-full rounded border p-3"
          value={form.urgency}
          onChange={(e) => setForm({ ...form, urgency: e.target.value })}
        >
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>

        <select
          className="w-full rounded border p-3"
          value={form.consultation_type}
          onChange={(e) =>
            setForm({ ...form, consultation_type: e.target.value })
          }
        >
          <option value="chat">💬 Chat Consultation</option>
          <option value="voice">📞 Voice Consultation</option>
          <option value="video">🎥 Video Consultation</option>
        </select>

        <input
          type="datetime-local"
          className="w-full rounded border p-3"
          value={form.preferred_time}
          onChange={(e) =>
            setForm({ ...form, preferred_time: e.target.value })
          }
        />

        {/* Summary Card */}
        <div className="rounded-lg bg-gray-50 p-4">
          <h3 className="mb-2 font-semibold">Consultation Summary</h3>
          <p className="text-sm">
            <strong>Urgency:</strong> {form.urgency}
          </p>
          <p className="text-sm">
            <strong>Type:</strong> {form.consultation_type}
          </p>
          <p className="text-sm">
            <strong>Age:</strong> {form.age || "Not specified"}
          </p>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-blue-600 px-4 py-3 text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Submitting..." : "Request Consultation"}
        </button>
      </form>
    </main>
  );
}
