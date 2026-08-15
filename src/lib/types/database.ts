/**
 * Hand-written to match supabase/migrations/0001_phase1_auth_roles.sql,
 * in the shape @supabase/postgrest-js (v2, bundled by supabase-js ^2.112)
 * expects: each table needs `Relationships`, and the schema needs
 * `Tables` / `Views` / `Functions`.
 *
 * Once the Supabase project exists, regenerate the real thing and replace
 * this file:
 *   npx supabase gen types typescript --project-id <ref> > src/lib/types/database.ts
 * Re-run after every migration that changes the schema.
 */

export type UserRole = "partner" | "manager" | "employee" | "intern" | "hr";

export type ProjectCategory =
  | "accounting"
  | "audit"
  | "consulting"
  | "gst"
  | "tds"
  | "itr";

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: "13";
  };
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          employee_code: string;
          full_name: string;
          role: UserRole;
          active: boolean;
          telegram_chat_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          employee_code: string;
          full_name: string;
          role: UserRole;
          active?: boolean;
          telegram_chat_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<{
          id: string;
          employee_code: string;
          full_name: string;
          role: UserRole;
          active: boolean;
          telegram_chat_id: string | null;
          created_at: string;
          updated_at: string;
        }>;
        Relationships: [];
      };
      category_manager: {
        Row: {
          category: ProjectCategory;
          primary_manager_id: string;
          backup_manager_id: string;
          updated_at: string;
        };
        Insert: {
          category: ProjectCategory;
          primary_manager_id: string;
          backup_manager_id: string;
          updated_at?: string;
        };
        Update: Partial<{
          category: ProjectCategory;
          primary_manager_id: string;
          backup_manager_id: string;
          updated_at: string;
        }>;
        Relationships: [
          {
            foreignKeyName: "category_manager_primary_manager_id_fkey";
            columns: ["primary_manager_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "category_manager_backup_manager_id_fkey";
            columns: ["backup_manager_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      resolve_login_email: {
        Args: { identifier: string };
        Returns: string;
      };
    };
    Enums: {
      user_role: UserRole;
      project_category: ProjectCategory;
    };
  };
}
