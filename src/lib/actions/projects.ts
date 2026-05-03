"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import type { Project, ProjectInsert, ProjectUpdate } from "@/lib/types/database";

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function getAuthenticatedUser() {
    const supabase = await createClient();
    const {
        data: { user },
        error,
    } = await supabase.auth.getUser();

    if (error || !user) {
        redirect("/login");
    }

    return { supabase, user };
}

// ─── Create Project ──────────────────────────────────────────────────────────

export async function createProject(
    title?: string
): Promise<{ project?: Project; error?: string }> {
    try {
        const { supabase, user } = await getAuthenticatedUser();

        // Check project quota before creating
        const { data: quota } = await supabase
            .from("user_quotas")
            .select("projects_total, projects_used")
            .eq("user_id", user.id)
            .single();

        if (quota && quota.projects_used >= quota.projects_total) {
            return {
                error: `Project limit reached (${quota.projects_total} projects). Upgrade your plan to create more.`,
            };
        }

        const insert: ProjectInsert = {
            user_id: user.id,
            title: title?.trim() || "Untitled Project",
            status: "draft",
        };

        const { data, error } = await supabase
            .from("projects")
            .insert(insert)
            .select()
            .single();

        if (error) {
            return { error: error.message };
        }

        // Increment projects_used
        await supabase
            .from("user_quotas")
            .update({ projects_used: (quota?.projects_used ?? 0) + 1 })
            .eq("user_id", user.id);

        revalidatePath("/dashboard");
        return { project: data as Project };
    } catch {
        return { error: "Failed to create project. Please try again." };
    }
}

// ─── Get Projects ────────────────────────────────────────────────────────────

export async function getProjects(): Promise<{
    projects?: Project[];
    error?: string;
}> {
    try {
        const { supabase, user } = await getAuthenticatedUser();

        const { data, error } = await supabase
            .from("projects")
            .select("*")
            .eq("user_id", user.id)
            .order("updated_at", { ascending: false });

        if (error) {
            return { error: error.message };
        }

        return { projects: (data ?? []) as Project[] };
    } catch {
        return { error: "Failed to load projects." };
    }
}

// ─── Get Single Project ──────────────────────────────────────────────────────

export async function getProject(
    id: string
): Promise<{ project?: Project; error?: string }> {
    try {
        const { supabase, user } = await getAuthenticatedUser();

        const { data, error } = await supabase
            .from("projects")
            .select("*")
            .eq("id", id)
            .eq("user_id", user.id)
            .single();

        if (error) {
            return { error: "Project not found." };
        }

        return { project: data as Project };
    } catch {
        return { error: "Failed to load project." };
    }
}

// ─── Update Project ──────────────────────────────────────────────────────────

export async function updateProject(
    id: string,
    updates: ProjectUpdate
): Promise<{ project?: Project; error?: string }> {
    try {
        const { supabase, user } = await getAuthenticatedUser();

        const { data, error } = await supabase
            .from("projects")
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq("id", id)
            .eq("user_id", user.id)
            .select()
            .single();

        if (error) {
            return { error: error.message };
        }

        revalidatePath("/dashboard");
        revalidatePath(`/dashboard/projects/${id}`);
        return { project: data as Project };
    } catch {
        return { error: "Failed to update project." };
    }
}

// ─── Delete Project ──────────────────────────────────────────────────────────

export async function deleteProject(
    id: string
): Promise<{ error?: string }> {
    try {
        const { supabase, user } = await getAuthenticatedUser();

        const { error } = await supabase
            .from("projects")
            .delete()
            .eq("id", id)
            .eq("user_id", user.id);

        if (error) {
            return { error: error.message };
        }

        // Decrement projects_used
        const { data: quota } = await supabase
            .from("user_quotas")
            .select("projects_used")
            .eq("user_id", user.id)
            .single();

        if (quota && quota.projects_used > 0) {
            await supabase
                .from("user_quotas")
                .update({ projects_used: quota.projects_used - 1 })
                .eq("user_id", user.id);
        }

        revalidatePath("/dashboard");
        return {};
    } catch {
        return { error: "Failed to delete project." };
    }
}

// ─── Update Profile ──────────────────────────────────────────────────────────

export async function updateProfile(
    updates: { full_name?: string; avatar_url?: string }
): Promise<{ error?: string }> {
    try {
        const { supabase, user } = await getAuthenticatedUser();

        const { error } = await supabase
            .from("profiles")
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq("id", user.id);

        if (error) {
            return { error: error.message };
        }

        revalidatePath("/dashboard/settings");
        return {};
    } catch {
        return { error: "Failed to update profile." };
    }
}
