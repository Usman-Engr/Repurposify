/**
 * Database Types — Single source of truth for all Supabase table interfaces.
 * These types mirror the Supabase schema exactly. When you add/modify a table
 * in Supabase, update the corresponding type here.
 *
 * Convention: Each table has three types:
 *   - Row     → what you SELECT (full row)
 *   - Insert  → what you INSERT (required fields only)
 *   - Update  → what you UPDATE (all fields optional)
 */

// ─── Profiles ────────────────────────────────────────────────────────────────

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  plan: PlanTier;
  onboarding_completed: boolean;
  preferences: UserPreferences;
  created_at: string;
  updated_at: string;
}

export interface ProfileInsert {
  id: string;
  email: string;
  full_name?: string | null;
  avatar_url?: string | null;
  plan?: PlanTier;
  onboarding_completed?: boolean;
  preferences?: UserPreferences;
}

export interface ProfileUpdate {
  full_name?: string | null;
  avatar_url?: string | null;
  plan?: PlanTier;
  onboarding_completed?: boolean;
  preferences?: UserPreferences;
  updated_at?: string;
}

// ─── User Quotas ─────────────────────────────────────────────────────────────

export interface UserQuota {
  user_id: string;
  minutes_total: number;
  minutes_used: number;
  projects_total: number;
  projects_used: number;
  reset_at: string;
}

export interface UserQuotaUpdate {
  minutes_total?: number;
  minutes_used?: number;
  projects_total?: number;
  projects_used?: number;
  reset_at?: string;
}

// ─── Projects ────────────────────────────────────────────────────────────────

export interface Project {
  id: string;
  user_id: string;
  title: string;
  status: ProjectStatus;
  source_file_name: string | null;
  source_file_url: string | null;
  source_file_size: number | null;
  source_duration_seconds: number | null;
  transcript: TranscriptData | null;
  generated_content: GeneratedContent | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectInsert {
  user_id: string;
  title?: string;
  status?: ProjectStatus;
  source_file_name?: string | null;
  source_file_url?: string | null;
  source_file_size?: number | null;
}

export interface ProjectUpdate {
  title?: string;
  status?: ProjectStatus;
  source_file_name?: string | null;
  source_file_url?: string | null;
  source_file_size?: number | null;
  source_duration_seconds?: number | null;
  transcript?: TranscriptData | null;
  generated_content?: GeneratedContent | null;
  error_message?: string | null;
  updated_at?: string;
}

// ─── Subscriptions ───────────────────────────────────────────────────────────

export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan: PlanTier;
  status: SubscriptionStatus;
  current_period_start: string | null;
  current_period_end: string | null;
  created_at: string;
}

export interface SubscriptionInsert {
  user_id: string;
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
  plan?: PlanTier;
  status?: SubscriptionStatus;
  current_period_start?: string | null;
  current_period_end?: string | null;
}

export interface SubscriptionUpdate {
  stripe_customer_id?: string | null;
  stripe_subscription_id?: string | null;
  plan?: PlanTier;
  status?: SubscriptionStatus;
  current_period_start?: string | null;
  current_period_end?: string | null;
}

// ─── Enums & Shared Types ────────────────────────────────────────────────────

export type PlanTier = "free" | "pro" | "enterprise";

export type ProjectStatus =
  | "draft"
  | "uploading"
  | "transcribing"
  | "editing"
  | "generating"
  | "completed"
  | "failed";

export type SubscriptionStatus =
  | "active"
  | "canceled"
  | "past_due"
  | "trialing";

// ─── Nested JSONB Types ──────────────────────────────────────────────────────

export interface UserPreferences {
  brandVoice?: BrandVoice;
  defaultPlatforms?: string[];
  theme?: "light" | "dark" | "system";
}

export interface BrandVoice {
  tone: string;
  vocabulary: string[];
  writingStyleExamples: string[];
  avoidWords: string[];
}

export interface TranscriptData {
  segments: TranscriptSegment[];
  language: string;
  duration_seconds: number;
}

export interface TranscriptSegment {
  id: string;
  start: number;
  end: number;
  text: string;
  speaker: string | null;
}

export interface GeneratedContent {
  [platformId: string]: PlatformContent;
}

export interface PlatformContent {
  platformId: string;
  content: string;
  metadata: {
    charCount: number;
    wordCount: number;
    generatedAt: string;
    modelUsed: string;
    validated: boolean;
    validationFixes: string[];
  };
}

// ─── Supabase Database Type Map ──────────────────────────────────────────────

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: ProfileInsert;
        Update: ProfileUpdate;
      };
      user_quotas: {
        Row: UserQuota;
        Insert: { user_id: string };
        Update: UserQuotaUpdate;
      };
      projects: {
        Row: Project;
        Insert: ProjectInsert;
        Update: ProjectUpdate;
      };
      subscriptions: {
        Row: Subscription;
        Insert: SubscriptionInsert;
        Update: SubscriptionUpdate;
      };
    };
  };
}
