"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error: string | null };

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const identifier = String(formData.get("identifier") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  if (!identifier || !password) {
    return { error: "Enter your employee ID or email, and your password." };
  }

  const supabase = await createClient();

  // Resolve employee code -> real auth email (also accepts a real email
  // as-is). Generic error either way so we don't leak which part failed.
  const { data: email, error: resolveError } = await supabase.rpc(
    "resolve_login_email",
    { identifier },
  );

  if (resolveError || !email) {
    return { error: "Invalid employee ID/email or password." };
  }

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return { error: "Invalid employee ID/email or password." };
  }

  redirect(next || "/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
