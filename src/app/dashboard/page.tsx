import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { StatsBar } from "@/components/dashboard/stats-bar";
import { ProjectGrid } from "@/components/dashboard/project-grid";
import type { Project, UserQuota } from "@/lib/types/database";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch projects — this is the critical query
  const { data: projectsData, error: projectsError } = await supabase
    .from("projects")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  // If projects table doesn't exist, show empty state instead of crashing
  const projects = (projectsData ?? []) as Project[];

  // Fetch quota — non-critical, use defaults if table doesn't exist
  let quota: UserQuota | null = null;
  try {
    const { data: quotaData } = await supabase
      .from("user_quotas")
      .select("*")
      .eq("user_id", user.id)
      .single();
    quota = quotaData as UserQuota | null;
  } catch {
    // Table might not exist yet — that's OK
  }

  const completedCount = projects.filter((p) => p.status === "completed").length;

  const defaultQuota: UserQuota = {
    user_id: user.id,
    minutes_total: 30,
    minutes_used: 0,
    projects_total: 3,
    projects_used: projects.length,
    reset_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your projects and track your usage.
        </p>
      </div>

      {/* DB setup warning */}
      {projectsError && (
        <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/5 px-4 py-3 text-sm">
          <p className="font-medium text-yellow-600 dark:text-yellow-400 mb-1">Database setup required</p>
          <p className="text-muted-foreground">
            Run the SQL schema in your Supabase SQL Editor to create the required tables.
            <span className="block mt-1 font-mono text-xs text-muted-foreground/70">
              Error: {projectsError.message}
            </span>
          </p>
        </div>
      )}

      {/* Stats */}
      <StatsBar
        quota={quota ?? defaultQuota}
        completedProjectsCount={completedCount}
      />

      {/* Projects */}
      <ProjectGrid initialProjects={projects} />
    </div>
  );
}
