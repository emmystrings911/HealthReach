import { NextRequest, NextResponse } from "next/server";
import { supabase } from "../../lib/supabase";

type Disease = {
  id: string;
  [key: string]: unknown;
};

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q");

  if (!query) {
    return NextResponse.json([]);
  }

  // 1. Diseases whose name matches directly (e.g. "Malaria").
  const nameMatch = supabase
    .from("diseases")
    .select("*")
    .ilike("name", `%${query}%`);

  // 2. Diseases reached via a matching symptom (e.g. "fever" -> Malaria,
  // Typhoid, Pneumonia...). This is the part that was missing — the
  // original query only ever checked disease.name, so symptom search
  // (the app's core pitch) silently returned nothing.
  const symptomMatch = supabase
    .from("symptoms")
    .select("disease:diseases(*)")
    .ilike("symptom", `%${query}%`);

  const [nameResult, symptomResult] = await Promise.all([
    nameMatch,
    symptomMatch,
  ]);

  if (nameResult.error) {
    return NextResponse.json(
      { error: nameResult.error.message },
      { status: 500 }
    );
  }
  if (symptomResult.error) {
    return NextResponse.json(
      { error: symptomResult.error.message },
      { status: 500 }
    );
  }

  const nameDiseases = (nameResult.data || []) as Disease[];
  type SymptomRow = { disease: Disease | Disease[] };
  const fromSymptoms = (
    (symptomResult.data || []) as unknown as SymptomRow[]
  )
    .flatMap((row) => (Array.isArray(row.disease) ? row.disease : [row.disease]))
    .filter(
      (d): d is Disease => Boolean(d && typeof d === "object" && "id" in d)
    );

  // Merge + de-duplicate (a disease can match on both name and symptom).
  const merged = new Map<string, Disease>();
  for (const d of [...nameDiseases, ...fromSymptoms]) {
    merged.set(d.id, d);
  }

  return NextResponse.json(Array.from(merged.values()));
}
