"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "./components/Navbar";
import { supabase } from "./lib/supabase";

export default function HomePage() {
  const [symptom, setSymptom] = useState("");
  const router = useRouter();

  const [diseaseCount, setDiseaseCount] = useState<number | null>(null);
  const [pharmacyCount, setPharmacyCount] = useState<number | null>(null);

  useEffect(() => {
    supabase
      .from("diseases")
      .select("*", { count: "exact", head: true })
      .then(({ count }) => setDiseaseCount(count ?? 0));

    supabase
      .from("community_pharmacies")
      .select("*", { count: "exact", head: true })
      .then(({ count }) => setPharmacyCount(count ?? 0));
  }, []);

  const handleSearch = () => {
    if (!symptom.trim()) return;
    router.push(`/diseases?search=${encodeURIComponent(symptom)}`);
  };

  const goToTopic = (topic: string) => {
    router.push(`/diseases?search=${encodeURIComponent(topic)}`);
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/images/doctor.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 via-blue-800/70 to-green-800/70" />

        <div className="relative z-10">
          <div className="mx-auto max-w-5xl px-6 py-24 text-center">
            <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-blue-100 blur-3xl" />
            <div className="absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-green-100 blur-3xl" />

            <div className="mb-4 text-5xl">🏥</div>

            <h1 className="text-5xl font-bold text-white">HealthReach</h1>

            <p className="mt-6 text-xl text-blue-100">
              Expanding Healthcare Access Through Technology
            </p>

            <p className="mx-auto mt-4 max-w-2xl text-blue-50">
              Get health education, understand symptoms, locate nearby
              pharmacies, and connect with healthcare professionals.
            </p>

            {/* QUICK SEARCH */}
            <div className="mx-auto mt-10 max-w-xl">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={symptom}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSearch();
                  }}
                  onChange={(e) => setSymptom(e.target.value)}
                  placeholder="Search symptoms e.g. fever"
                  aria-label="Search symptoms or diseases"
                  className="flex-1 rounded-lg border p-3"
                />
                <button
                  onClick={handleSearch}
                  className="rounded-lg bg-blue-600 px-5 text-white hover:bg-blue-700"
                >
                  Search
                </button>
              </div>
            </div>

            {/* CTA BUTTONS */}
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/symptom-checker"
                className="rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
              >
                Check Symptoms
              </Link>
              <Link
                href="/pharmacies"
                className="rounded-lg border bg-white px-6 py-3 hover:bg-gray-50"
              >
                Find Pharmacy
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y bg-white">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-600">
            <span>✓ Symptom Guidance</span>
            <span>✓ Nearby Pharmacies</span>
            <span>✓ Telemedicine Access</span>
            <span>✓ Health Education</span>
            <span>✓ Emergency Support</span>
          </div>
        </div>
      </section>

      {/* HEALTH STATS — real counts from the database, not placeholders */}
      <section className="mx-auto my-12 max-w-5xl px-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-lg bg-white p-6 text-center shadow-sm">
            <div className="text-3xl font-bold text-blue-600">
              {diseaseCount === null ? "—" : diseaseCount}
            </div>
            <div className="text-sm text-gray-500">Conditions covered</div>
          </div>

          <div className="rounded-lg bg-white p-6 text-center shadow-sm">
            <div className="text-3xl font-bold text-green-600">
              {pharmacyCount === null ? "—" : pharmacyCount}
            </div>
            <div className="text-sm text-gray-500">Pharmacies listed</div>
          </div>

          <div className="rounded-lg bg-white p-6 text-center shadow-sm">
            <div className="text-3xl font-bold text-purple-600">24/7</div>
            <div className="text-sm text-gray-500">Access</div>
          </div>

          <div className="rounded-lg bg-white p-6 text-center shadow-sm">
            <div className="text-3xl font-bold text-orange-600">Free</div>
            <div className="text-sm text-gray-500">Symptom Guidance</div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="mb-10 text-center text-3xl font-bold">How It Works</h2>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="mb-3 text-3xl">🔍</div>
            <h3 className="font-semibold">Describe Symptoms</h3>
            <p className="mt-2 text-sm text-gray-600">
              Search symptoms in simple language.
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="mb-3 text-3xl">📚</div>
            <h3 className="font-semibold">Get Health Guidance</h3>
            <p className="mt-2 text-sm text-gray-600">
              Understand possible conditions and health education.
            </p>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="mb-3 text-3xl">💊</div>
            <h3 className="font-semibold">Find Care Nearby</h3>
            <p className="mt-2 text-sm text-gray-600">
              Locate pharmacies and healthcare services close to you.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-blue-600 py-20">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h2 className="text-4xl font-bold text-white">
            Healthcare Assistance At Your Fingertips
          </h2>
          <p className="mt-4 text-blue-100">
            Search symptoms, learn about diseases, find nearby pharmacies and
            request consultations from healthcare professionals.
          </p>

          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/symptom-checker"
              className="rounded-lg bg-white px-6 py-3 text-blue-600"
            >
              Start Symptom Check
            </Link>
            <Link
              href="/consultation"
              className="rounded-lg border border-white px-6 py-3 text-white"
            >
              Request Consultation
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-12">
        <h2 className="mb-8 text-center text-3xl font-bold">
          Popular Health Topics
        </h2>

        <div className="flex flex-wrap justify-center gap-3">
          {[
            "Malaria",
            "Typhoid",
            "Hypertension",
            "Diabetes",
            "Asthma",
            "Tuberculosis",
          ].map((topic) => (
            <button
              key={topic}
              onClick={() => goToTopic(topic)}
              className="rounded-full border bg-white px-5 py-2 hover:bg-blue-50"
            >
              {topic}
            </button>
          ))}
        </div>
      </section>

      {/* EMERGENCY CTA */}
      <section className="mx-auto max-w-5xl px-6">
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <div className="text-xl font-bold text-red-700">
            🚨 Medical Emergency?
          </div>
          <p className="mt-2 text-sm text-red-600">
            If someone is unconscious, having severe difficulty breathing,
            heavy bleeding, or chest pain, seek emergency medical help
            immediately.
          </p>
          <div className="mt-4 flex gap-3">
            <a href="tel:112" className="rounded-lg bg-red-600 px-5 py-3 text-white">
              Call Emergency
            </a>
            <Link href="/pharmacies" className="rounded-lg border bg-white px-5 py-3">
              Find Nearby Pharmacy
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="mx-auto grid max-w-5xl gap-6 px-6 py-16 md:grid-cols-3">
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-3 text-3xl">🩺</div>
          <h3 className="font-semibold">Symptom Checker</h3>
          <p className="mt-2 text-sm text-gray-600">
            Learn about diseases and symptoms using simple language.
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-3 text-3xl">💊</div>
          <h3 className="font-semibold">Nearby Pharmacies</h3>
          <p className="mt-2 text-sm text-gray-600">
            Locate pharmacies near you and get directions instantly.
          </p>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-3 text-3xl">👨‍⚕️</div>
          <h3 className="font-semibold">Telemedicine</h3>
          <p className="mt-2 text-sm text-gray-600">
            Connect with healthcare professionals remotely.
          </p>
        </div>
      </section>

      {/* DISCLAIMER */}
      <section className="mx-auto max-w-5xl px-6 pb-10">
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          ⚠ HealthReach provides educational information and should not
          replace professional medical advice.
        </div>
      </section>

      <footer className="border-t bg-white">
        <div className="mx-auto max-w-5xl px-6 py-10">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <h3 className="font-bold text-blue-600">HealthReach</h3>
              <p className="mt-2 text-sm text-gray-600">
                Expanding Healthcare Access Through Technology.
              </p>
            </div>

            <div>
              <h4 className="font-semibold">Services</h4>
              <div className="mt-2 flex flex-col gap-2 text-sm text-gray-600">
                <Link href="/diseases">Symptom Checker</Link>
                <Link href="/pharmacies">Pharmacy Locator</Link>
                <Link href="/consultation">Telemedicine</Link>
              </div>
            </div>

            <div>
              <h4 className="font-semibold">Emergency</h4>
              <a href="tel:112" className="mt-2 block text-red-600">
                📞 Call 112
              </a>
            </div>
          </div>

          <div className="mt-8 border-t pt-6 text-center text-sm text-gray-500">
            © 2026 HealthReach. Built for healthcare accessibility.
          </div>
        </div>
      </footer>
    </main>
  );
}
