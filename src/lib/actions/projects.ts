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

        // CRIT-2 FIX: Atomic increment via RPC
        await supabase.rpc("increment_projects_used", {
            p_user_id: user.id,
            p_count: 1,
        });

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

        // CRIT-3 FIX: Clean up storage files before deleting project
        const { data: project } = await supabase
            .from("projects")
            .select("source_file_url")
            .eq("id", id)
            .eq("user_id", user.id)
            .single();

        // Delete the project record
        const { error } = await supabase
            .from("projects")
            .delete()
            .eq("id", id)
            .eq("user_id", user.id);

        if (error) {
            return { error: error.message };
        }

        // Delete storage files (fire-and-forget — don't block on this)
        if (project?.source_file_url) {
            supabase.storage
                .from("repurposify-uploads")
                .remove([project.source_file_url])
                .catch((err) => console.error("Storage cleanup failed:", err));
        }

        // Also try to remove the entire project folder
        const folderPath = `${user.id}/${id}`;
        supabase.storage
            .from("repurposify-uploads")
            .list(folderPath)
            .then(({ data: files }) => {
                if (files && files.length > 0) {
                    const paths = files.map((f) => `${folderPath}/${f.name}`);
                    supabase.storage.from("repurposify-uploads").remove(paths);
                }
            })
            .catch(() => {});

        // CRIT-2 FIX: Atomic decrement via RPC
        await supabase.rpc("increment_projects_used", {
            p_user_id: user.id,
            p_count: -1,
        });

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
