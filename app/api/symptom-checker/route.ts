/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";

import {
  getDiseases,
} from "../../services/disease.service";

export async function POST(
  request: Request
) {
  const { symptoms } =
    await request.json();

  const dangerSymptoms = [
  "chest pain",
  "difficulty breathing",
  "unconscious",
  "seizure",
  "stroke",
];

const emergency =
  dangerSymptoms.some((danger) =>
    symptoms
      .toLowerCase()
      .includes(danger)
  );

  const diseaseList =
    await getDiseases();

  const userSymptoms =
    symptoms
      .toLowerCase()
      .split(",")
      .map((s: string) =>
        s.trim()
      );

  const results = diseaseList
    .map((disease) => {

      const diseaseSymptoms =
  (disease.symptoms || []).map(
    (s: any) =>
      s.symptom.toLowerCase()
  );
  if (diseaseSymptoms.length === 0) {
  return null;
}

      const matches =
        diseaseSymptoms.filter(
          (symptom: string) =>
            userSymptoms.some(
              (input: string) =>
                symptom.includes(input)
            )
        );

      const confidence =
        Math.round(
          (matches.length /
            diseaseSymptoms.length) *
            100
        );

      return {
        name: disease.name,
        slug: disease.slug,
        confidence,
        reason: `${matches.length} symptom match(es) found`,
      };
    })
    .filter(
      (disease): disease is Exclude<typeof disease, null> =>
        disease !== null && disease.confidence > 0
    )
    .sort(
      (a, b) =>
        b.confidence - a.confidence
    )
    .slice(0, 5);

 return NextResponse.json({
  emergency,
  results,
});
}