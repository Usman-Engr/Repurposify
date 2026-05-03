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

  // Fetch projects and quota in parallel
  const [projectsResult, quotaResult] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("user_quotas")
      .select("*")
      .eq("user_id", user.id)
      .single(),
  ]);

  const projects = (projectsResult.data ?? []) as Project[];
  const quota = quotaResult.data as UserQuota | null;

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
