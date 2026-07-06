import Link from "next/link";

import {
  getDiseaseBySlug,
} from "../../services/disease.service";

import { Symptom } from "../../types/symptom";

export default async function DiseasePage({
  params,
}: {
  params: Promise<{
    slug: string;
  }>;
}) {
  const { slug } = await params;

  const disease =
    await getDiseaseBySlug(slug);

  return (
    <main className="min-h-screen bg-gray-50 p-8">

      <div className="mx-auto max-w-6xl">

        {/* Header */}

        <div className="mb-8">

          <Link
            href="/diseases"
            className="text-blue-600 hover:underline"
          >
            ← Back to Diseases
          </Link>

          <h1 className="mt-4 text-4xl font-bold">
            {disease.name}
          </h1>

          <div
            className="
            mt-3
            inline-block
            rounded-full
            bg-yellow-100
            px-3
            py-1
            text-sm
            font-medium
            text-yellow-700
            "
          >
            Health Information
          </div>

        </div>

        {/* Overview */}

        <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">

          <h2 className="mb-3 text-xl font-bold">
            Overview
          </h2>

          <p className="leading-7 text-gray-700">
            {disease.overview}
          </p>

        </section>

        {/* Symptoms + Treatment */}

        <div className="mb-6 grid gap-6 md:grid-cols-2">

          <section className="rounded-xl bg-white p-6 shadow-sm">

            <h2 className="mb-4 text-xl font-bold">
              Symptoms
            </h2>

            <ul className="space-y-3">

              {disease.symptoms.map(
                (symptom: Symptom) => (
                  <li
                    key={symptom.id}
                    className="
                    rounded-lg
                    bg-gray-50
                    p-3
                    "
                  >
                    <div className="font-medium">
                      {symptom.symptom}
                    </div>

                    <div className="mt-1 text-sm text-gray-600">
                      {
                        symptom.layman_description
                      }
                    </div>
                  </li>
                )
              )}

            </ul>

          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">

            <h2 className="mb-4 text-xl font-bold">
              Treatment
            </h2>

            <p className="leading-7 text-gray-700">
              {disease.treatment}
            </p>

          </section>

        </div>

        {/* Prevention */}

        <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">

          <h2 className="mb-4 text-xl font-bold">
            Prevention
          </h2>

          <p className="leading-7 text-gray-700">
            {disease.prevention}
          </p>

        </section>

        {/* Emergency Signs */}

        <section
          className="
          mb-6
          rounded-xl
          border
          border-red-200
          bg-red-50
          p-6
          "
        >

          <h2 className="mb-4 text-xl font-bold text-red-700">
            🚨 Emergency Signs
          </h2>

          <p className="leading-7 text-red-800">
            {disease.emergency_signs}
          </p>

        </section>

        {/* Pharmacy CTA */}

        <section
          className="
          mb-4
          rounded-xl
          bg-blue-50
          p-6
          "
        >

          <h3 className="text-xl font-bold">
            Need Medication?
          </h3>

          <p className="mt-2 text-gray-600">
            Find nearby pharmacies and get
            directions instantly.
          </p>

          <Link
            href="/pharmacies"
            className="
            mt-4
            inline-block
            rounded-lg
            bg-blue-600
            px-5
            py-3
            text-white
            "
          >
            Find Nearby Pharmacy
          </Link>

        </section>

        {/* Telemedicine CTA */}

        <section
          className="
          mb-8
          rounded-xl
          bg-green-50
          p-6
          "
        >

          <h3 className="text-xl font-bold">
            Need Professional Advice?
          </h3>

          <p className="mt-2 text-gray-600">
            Speak with a healthcare
            professional remotely.
          </p>

          <Link
            href="/telemedicine"
            className="
            mt-4
            inline-block
            rounded-lg
            bg-green-600
            px-5
            py-3
            text-white
            "
          >
            Start Consultation
          </Link>

        </section>

        {/* Disclaimer */}

        <section
          className="
          rounded-lg
          border
          border-amber-200
          bg-amber-50
          p-4
          text-sm
          text-amber-800
          "
        >
          ⚠ This information is provided for
          educational purposes only and should
          not replace professional medical
          advice, diagnosis, or treatment.
        </section>

      </div>

    </main>
  );
}