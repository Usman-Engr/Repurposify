/**
 * GET /api/projects/[id]/status
 *
 * Status polling endpoint. Client polls every 3 seconds.
 * Returns { status, progress, estimatedTimeRemaining }
 * Client stops polling when status = 'editing' or 'failed'.
 */

import { type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(
    _request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const supabase = await createClient();

        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { data: project, error } = await supabase
            .from("projects")
            .select("id, status, error_message, source_duration_seconds, updated_at")
            .eq("id", id)
            .eq("user_id", user.id)
            .single();

        if (error || !project) {
            return Response.json({ error: "Project not found" }, { status: 404 });
        }

        // Estimate progress based on status
        const progressMap: Record<string, number> = {
            draft: 0,
            uploading: 20,
            transcribing: 60,
            editing: 100,
            generating: 80,
            completed: 100,
            failed: 0,
        };

        const progress = progressMap[project.status] ?? 0;

        // Rough time estimate for transcribing (1 min audio ≈ 10s processing)
        let estimatedTimeRemaining: number | null = null;
        if (project.status === "transcribing" && project.source_duration_seconds) {
            estimatedTimeRemaining = Math.max(
                5,
                Math.round(project.source_duration_seconds / 6)
            );
        }

        return Response.json({
            status: project.status,
            progress,
            estimatedTimeRemaining,
            errorMessage: project.error_message ?? null,
            updatedAt: project.updated_at,
        });
    } catch (err) {
        console.error("[GET /api/projects/[id]/status]", err);
        return Response.json({ error: "Internal server error" }, { status: 500 });
    }
}
