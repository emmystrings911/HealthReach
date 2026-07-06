import { supabase } from "../lib/supabase";

export async function getPharmacies() {
  const { data, error } = await supabase
    .from("community_pharmacies")
    .select("*");

  if (error) throw error;

  return data || [];
}