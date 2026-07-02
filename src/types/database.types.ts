/**
 * 이 파일은 supabase/migrations의 스키마와 1:1로 매칭됩니다.
 * Supabase 프로젝트 생성 후에는 아래 명령으로 자동 생성된 파일로 교체하는 것을 권장합니다.
 *   npx supabase gen types typescript --project-id <id> --schema public > src/types/database.types.ts
 * 그 전까지는 이 수동 정의를 단일 진실 소스(source of truth)로 사용합니다.
 */

export type Priority = 1 | 2 | 3; // 1=high, 2=mid, 3=low
export type ThemePreference = "light" | "dark" | "system";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          avatar_url: string | null;
          theme: ThemePreference;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["profiles"]["Row"]> & {
          id: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Row"]>;
      };
      subjects: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          color: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["subjects"]["Row"]> & {
          owner_id: string;
          name: string;
          color: string;
        };
        Update: Partial<Database["public"]["Tables"]["subjects"]["Row"]>;
      };
      todos: {
        Row: {
          id: string;
          owner_id: string;
          subject_id: string | null;
          title: string;
          priority: Priority;
          due_date: string | null;
          is_completed: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["todos"]["Row"]> & {
          owner_id: string;
          title: string;
        };
        Update: Partial<Database["public"]["Tables"]["todos"]["Row"]>;
      };
      exams: {
        Row: {
          id: string;
          owner_id: string;
          subject_id: string | null;
          title: string;
          exam_date: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["exams"]["Row"]> & {
          owner_id: string;
          title: string;
          exam_date: string;
        };
        Update: Partial<Database["public"]["Tables"]["exams"]["Row"]>;
      };
      calendar_events: {
        Row: {
          id: string;
          owner_id: string;
          title: string;
          start_at: string;
          end_at: string;
          all_day: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["calendar_events"]["Row"]> & {
          owner_id: string;
          title: string;
          start_at: string;
          end_at: string;
        };
        Update: Partial<Database["public"]["Tables"]["calendar_events"]["Row"]>;
      };
      notes: {
        Row: {
          id: string;
          owner_id: string;
          subject_id: string | null;
          title: string;
          content_md: string | null;
          updated_at: string;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["notes"]["Row"]> & {
          owner_id: string;
          title: string;
        };
        Update: Partial<Database["public"]["Tables"]["notes"]["Row"]>;
      };
      files: {
        Row: {
          id: string;
          owner_id: string;
          subject_id: string | null;
          storage_path: string;
          file_name: string;
          mime_type: string;
          size_bytes: number;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["files"]["Row"]> & {
          owner_id: string;
          storage_path: string;
          file_name: string;
          mime_type: string;
          size_bytes: number;
        };
        Update: Partial<Database["public"]["Tables"]["files"]["Row"]>;
      };
      quick_memos: {
        Row: {
          owner_id: string;
          content: string;
          updated_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["quick_memos"]["Row"]> & {
          owner_id: string;
        };
        Update: Partial<Database["public"]["Tables"]["quick_memos"]["Row"]>;
      };
      admin_users: {
        Row: { user_id: string; granted_at: string };
        Insert: { user_id: string; granted_at?: string };
        Update: Partial<Database["public"]["Tables"]["admin_users"]["Row"]>;
      };
      system_settings: {
        Row: {
          id: boolean;
          maintenance_enabled: boolean;
          maintenance_title: string;
          maintenance_message: string;
          maintenance_estimated_finish: string | null;
          maintenance_button_text: string | null;
          maintenance_button_url: string | null;
          emergency_shutdown_enabled: boolean;
          whitelist_enabled: boolean;
          region_access_mode: RegionAccessMode;
          region_list: string[];
          updated_at: string;
          updated_by: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["system_settings"]["Row"]>;
        Update: Partial<Database["public"]["Tables"]["system_settings"]["Row"]>;
      };
      feature_flags: {
        Row: {
          key: string;
          label: string;
          description: string | null;
          enabled: boolean;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["feature_flags"]["Row"]> & { key: string; label: string };
        Update: Partial<Database["public"]["Tables"]["feature_flags"]["Row"]>;
      };
      kill_switches: {
        Row: {
          key: string;
          label: string;
          killed: boolean;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: Partial<Database["public"]["Tables"]["kill_switches"]["Row"]> & { key: string; label: string };
        Update: Partial<Database["public"]["Tables"]["kill_switches"]["Row"]>;
      };
      whitelist_entries: {
        Row: {
          id: string;
          email: string;
          note: string | null;
          added_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["whitelist_entries"]["Row"]> & { email: string };
        Update: Partial<Database["public"]["Tables"]["whitelist_entries"]["Row"]>;
      };
      broadcasts: {
        Row: {
          id: string;
          title: string;
          content: string;
          color: BroadcastColor;
          priority: number;
          display_type: BroadcastDisplayType;
          start_at: string;
          end_at: string | null;
          is_pinned: boolean;
          dismissible: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["broadcasts"]["Row"]> & { title: string; content: string };
        Update: Partial<Database["public"]["Tables"]["broadcasts"]["Row"]>;
      };
      maintenance_schedules: {
        Row: {
          id: string;
          title: string;
          message: string;
          start_at: string;
          end_at: string;
          announce_at: string | null;
          status: MaintenanceScheduleStatus;
          created_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["maintenance_schedules"]["Row"]> & {
          title: string;
          message: string;
          start_at: string;
          end_at: string;
        };
        Update: Partial<Database["public"]["Tables"]["maintenance_schedules"]["Row"]>;
      };
      admin_audit_logs: {
        Row: {
          id: string;
          admin_id: string | null;
          action: string;
          detail: Record<string, unknown> | null;
          ip_address: string | null;
          user_agent: string | null;
          target: string | null;
          previous_value: Record<string, unknown> | null;
          new_value: Record<string, unknown> | null;
          success: boolean;
          created_at: string;
        };
        Insert: Partial<Database["public"]["Tables"]["admin_audit_logs"]["Row"]> & {
          action: string;
        };
        Update: Partial<Database["public"]["Tables"]["admin_audit_logs"]["Row"]>;
      };
      login_attempts: {
        Row: { id: string; identifier: string; succeeded: boolean; created_at: string };
        Insert: { id?: string; identifier: string; succeeded: boolean; created_at?: string };
        Update: Partial<Database["public"]["Tables"]["login_attempts"]["Row"]>;
      };
    };
  };
}

export type RegionAccessMode = "disabled" | "allowlist" | "blocklist";
export type BroadcastColor = "blue" | "green" | "amber" | "red" | "gray";
export type BroadcastDisplayType = "banner" | "popup";
export type MaintenanceScheduleStatus = "pending" | "active" | "completed" | "cancelled";

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
