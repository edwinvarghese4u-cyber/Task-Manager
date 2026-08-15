import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/login/actions";

// Phase 1 checkpoint: prove auth + role lookup work end to end.
// Replaced by the real role-specific surfaces in Phases 4-5
// (9:30 meeting screen, inbox/calendar/kanban).
export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, employee_code, role, active")
    .eq("id", user.id)
    .single();

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-ink">OnePoint</h1>
        <form action={logout}>
          <button
            type="submit"
            className="text-sm text-ink-soft underline-offset-2 hover:underline"
          >
            Sign out
          </button>
        </form>
      </div>

      {profile ? (
        <div className="rounded-lg border border-border p-6">
          <p className="text-sm text-ink-soft">Signed in as</p>
          <p className="mt-1 text-lg font-medium text-ink">{profile.full_name}</p>
          <dl className="mt-4 grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-ink-soft">Employee code</dt>
            <dd className="text-ink">{profile.employee_code}</dd>
            <dt className="text-ink-soft">Role</dt>
            <dd className="capitalize text-ink">{profile.role}</dd>
            <dt className="text-ink-soft">Status</dt>
            <dd className="text-ink">{profile.active ? "Active" : "Deactivated"}</dd>
          </dl>
        </div>
      ) : (
        <div className="rounded-lg border border-status-warning bg-brand-primary-light p-6 text-sm text-ink">
          No profile row found for this account yet. An HR/partner account
          needs to insert a matching row in <code>public.profiles</code>{" "}
          (Phase 7 builds the onboarding UI for this).
        </div>
      )}

      <p className="text-sm text-ink-soft">
        Inbox, calendar, and kanban land in Phase 5. This page is the Phase 1
        checkpoint: sign-in works and the role is loaded correctly.
      </p>
    </main>
  );
}
