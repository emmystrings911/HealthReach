import { supabase } from "../lib/supabase";

export async function getCurrentProfile() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // No session at all = genuinely not logged in.
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  // A logged-in user with no profile row yet (e.g. the row failed to
  // get created at signup, or email confirmation delayed it) is NOT
  // the same as "not logged in". Self-heal by creating the missing
  // row instead of bouncing them back to /login.
  if (!data || error) {
    const fallbackName =
      (user.user_metadata?.full_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "there";

    const { data: created, error: createError } = await supabase
      .from("profiles")
      .upsert(
        { id: user.id, full_name: fallbackName, role: "patient" },
        { onConflict: "id" }
      )
      .select()
      .single();

    if (createError) {
      // Even if we couldn't persist it, return an in-memory profile
      // so the dashboard still renders instead of redirecting away.
      return { id: user.id, full_name: fallbackName, role: "patient" };
    }

    return created;
  }

  return data;
}