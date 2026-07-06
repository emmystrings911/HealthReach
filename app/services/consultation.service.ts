import { supabase } from "../lib/supabase";

export async function createConsultation(
  consultation: {
    full_name: string;
    phone: string;
    age?: number;
    symptoms: string;
    urgency?: string;
    consultation_type?: string;
    preferred_time?: string;
  }
) {
  // Attach the signed-in user's id when there is a session, so it shows
  // up on their dashboard later. Anonymous submissions still work fine —
  // user_id is nullable and RLS allows public inserts either way.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("consultations")
    .insert([{ ...consultation, user_id: user?.id ?? null }])
    .select();

  if (error) throw error;

  return data;
}

export async function getConsultationById(id: string) {
  const { data, error } = await supabase
    .from("consultations")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;

  return data;
}

export async function getConsultations() {
  const { data, error } = await supabase
    .from("consultations")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// Used by the patient dashboard to show "your" consultation history.
// Relies on the user_id column + RLS policy added in schema.sql.
export async function getMyConsultations() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("consultations")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data || [];
}

export async function updateConsultationStatus(
  id: string,
  status: string
) {
  const { data, error } = await supabase
    .from("consultations")
    .update({ status })
    .eq("id", id)
    .select();

  if (error) throw error;

  return data;
}
