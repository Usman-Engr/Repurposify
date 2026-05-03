import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";
import type { Project, Profile } from "@/lib/types/database";
import { ProjectWorkspaceClient } from "./workspace-client";
import { getSignedDownloadUrl } from "@/lib/actions/upload";

interface ProjectPageProps {
    params: Promise<{ id: string }>;
}

export default async function ProjectPage({ params }: ProjectPageProps) {
    const { id } = await params;
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    // Fetch project — this is the critical query
    const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .single();

    // If the projects table doesn't exist or the query fails, show a helpful error
    if (projectError || !projectData) {
        return (
            <div className="p-4 sm:p-6 max-w-5xl mx-auto">
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-5"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Dashboard
                </Link>

                <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 sm:p-8">
                    <div className="flex items-start gap-3 mb-4">
                        <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                        <div>
                            <h2 className="font-semibold text-destructive mb-1">Project not found</h2>
                            <p className="text-sm text-muted-foreground">
                                {projectError?.message?.includes("relation")
                                    ? "The database tables haven't been set up yet. Please run the SQL schema in your Supabase SQL Editor."
                                    : "This project doesn't exist or you don't have access to it."}
                            </p>
                            {projectError && (
                                <p className="text-xs text-muted-foreground mt-2 font-mono bg-muted/50 px-2 py-1 rounded">
                                    Debug: {projectError.message}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const project = projectData as Project;

    // Fetch profile for brand voice — non-critical, don't crash if it fails
    let brandVoice = undefined;
    try {
        const { data: profileData } = await supabase
            .from("profiles")
            .select("preferences")
            .eq("id", user.id)
            .single();

        const profile = profileData as Pick<Profile, "preferences"> | null;
        brandVoice = profile?.preferences?.brandVoice;
    } catch {
        // Profile table might not exist yet — that's OK, brand voice is optional
    }

    // Get signed audio URL if file exists (for audio player)
    let audioUrl: string | null = null;
    if (project.source_file_url) {
        const { url } = await getSignedDownloadUrl(project.source_file_url);
        audioUrl = url ?? null;
    }

    return (
        <div className="p-4 sm:p-6 max-w-5xl mx-auto">
            {/* Back nav */}
            <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-5"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
            </Link>

            {/* Project header */}
            <div className="mb-6">
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                    {project.title}
                </h1>
            </div>

            <ProjectWorkspaceClient
                project={project}
                audioUrl={audioUrl}
                brandVoice={brandVoice}
            />
        </div>
    );
}
