import { createClient } from "@/utils/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Project } from "@/lib/types/database";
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

    const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .single();

    if (error || !data) {
        notFound();
    }

    const project = data as Project;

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

            {/* Client workspace — handles status polling + all UI states */}
            <ProjectWorkspaceClient
                project={project}
                audioUrl={audioUrl}
            />
        </div>
    );
}
