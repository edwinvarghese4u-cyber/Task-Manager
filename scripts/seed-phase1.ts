/**
 * Phase 1 dev seed: creates a handful of test accounts covering every role,
 * plus the category -> manager map, so login and role loading can be
 * verified end to end before real staff data goes in (Phase 10).
 *
 * Usage:
 *   1. cp .env.example .env.local and fill in Supabase URL + service role key
 *   2. npx tsx scripts/seed-phase1.ts
 *
 * Safe to re-run: skips any employee_code that already exists.
 */

import { createClient } from "@supabase/supabase-js";
import type { Database, UserRole, ProjectCategory } from "../src/lib/types/database";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Fill in .env.local first.",
  );
  process.exit(1);
}

const DEV_PASSWORD = "OnePoint@123"; // dev-only seed data, not real credentials

const EMAIL_DOMAIN = "onepoint.internal";

type SeedUser = {
  employee_code: string;
  full_name: string;
  role: UserRole;
};

const SEED_USERS: SeedUser[] = [
  { employee_code: "PTR-01", full_name: "Partner One (test)", role: "partner" },
  { employee_code: "MGR-01", full_name: "Manager One (test)", role: "manager" },
  { employee_code: "MGR-02", full_name: "Manager Two (test)", role: "manager" },
  { employee_code: "EMP-01", full_name: "Employee One (test)", role: "employee" },
  { employee_code: "EMP-02", full_name: "Employee Two (test)", role: "employee" },
  { employee_code: "INT-01", full_name: "Intern One (test)", role: "intern" },
  { employee_code: "HR-01", full_name: "HR One (test)", role: "hr" },
];

// GST -> MGR-01 primary / MGR-02 backup; everything else -> MGR-02 primary / MGR-01 backup.
// Arbitrary for a dev seed — real mapping goes in during Phase 10.
const CATEGORY_MAP: { category: ProjectCategory; primary: string; backup: string }[] = [
  { category: "accounting", primary: "MGR-02", backup: "MGR-01" },
  { category: "audit", primary: "MGR-02", backup: "MGR-01" },
  { category: "consulting", primary: "MGR-02", backup: "MGR-01" },
  { category: "gst", primary: "MGR-01", backup: "MGR-02" },
  { category: "tds", primary: "MGR-01", backup: "MGR-02" },
  { category: "itr", primary: "MGR-01", backup: "MGR-02" },
];

async function main() {
  const admin = createClient<Database>(url!, serviceRoleKey!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const idByCode = new Map<string, string>();

  for (const u of SEED_USERS) {
    const email = `${u.employee_code.toLowerCase()}@${EMAIL_DOMAIN}`;

    const { data: existing } = await admin
      .from("profiles")
      .select("id")
      .eq("employee_code", u.employee_code)
      .maybeSingle();

    if (existing) {
      console.log(`skip (exists): ${u.employee_code}`);
      idByCode.set(u.employee_code, existing.id);
      continue;
    }

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password: DEV_PASSWORD,
      email_confirm: true,
    });

    if (createError || !created.user) {
      console.error(`auth create failed for ${u.employee_code}:`, createError?.message);
      continue;
    }

    const { error: profileError } = await admin.from("profiles").insert({
      id: created.user.id,
      employee_code: u.employee_code,
      full_name: u.full_name,
      role: u.role,
    });

    if (profileError) {
      console.error(`profile insert failed for ${u.employee_code}:`, profileError.message);
      continue;
    }

    idByCode.set(u.employee_code, created.user.id);
    console.log(`created: ${u.employee_code} (${u.role}) — login with "${u.employee_code}" / "${DEV_PASSWORD}"`);
  }

  for (const m of CATEGORY_MAP) {
    const primary_manager_id = idByCode.get(m.primary);
    const backup_manager_id = idByCode.get(m.backup);
    if (!primary_manager_id || !backup_manager_id) continue;

    const { error } = await admin
      .from("category_manager")
      .upsert({ category: m.category, primary_manager_id, backup_manager_id });

    if (error) {
      console.error(`category_manager upsert failed for ${m.category}:`, error.message);
    } else {
      console.log(`category_manager: ${m.category} -> primary ${m.primary}, backup ${m.backup}`);
    }
  }

  console.log("\nDone. All seed accounts share the password:", DEV_PASSWORD);
}

main();
