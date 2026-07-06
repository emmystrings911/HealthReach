import { supabase } from "../lib/supabase";

export async function getDiseases() {
  const { data, error } = await supabase
    .from("diseases")
    .select(`
      *,
      symptoms(*)
    `)
    .order("name");

  if (error) throw error;

  return data;
}

export async function getDiseaseBySlug(
  slug: string
) {
  const { data, error } = await supabase
    .from("diseases")
    .select(`
      *,
      symptoms(*)
    `)
    .eq("slug", slug)
    .single();

  if (error) throw error;

  return data;
}