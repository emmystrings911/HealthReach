import { supabase } from "../lib/supabase";

export async function registerUser(
  email: string,
  password: string,
  fullName: string
) {
  const { data, error } =
    await supabase.auth.signUp({
      email,
      password,
    });

  if (error) throw error;

  if (data.user) {
    await supabase
      .from("profiles")
      .insert([
        {
          id: data.user.id,
          full_name: fullName,
          role: "patient",
        },
      ]);
  }

  return data;
}

export async function loginUser(
  email: string,
  password: string
) {
  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error) throw error;

  return data;
}

export async function logoutUser() {
  await supabase.auth.signOut();
}