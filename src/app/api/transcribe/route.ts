/**
 * POST /api/transcribe
 *
 * Fire-and-forget transcription trigger.
 * Returns { jobId } immediately, processes async.
 * Client polls /api/projects/[id]/status for updates.
 */

// HIGH-2 FIX: Allow up to 300s for large file transcription (Vercel Pro limit)
// Free tier limit is 60s — upgrade Vercel plan for files > 10 min
export const maxDuration = 300;

import { type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { runTranscription } from "@/lib/services/transcription.service";

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json() as { projectId?: string; storagePath?: string };
        const { projectId, storagePath } = body;

        if (!projectId || !storagePath) {
            return Response.json(
                { error: "projectId and storagePath are required" },
                { status: 400 }
            );
        }

        // Verify project belongs to user
        const { data: project, error: projectError } = await supabase
            .from("projects")
            .select("id, status")
            .eq("id", projectId)
            .eq("user_id", user.id)
            .single();

        if (projectError || !project) {
            return Response.json({ error: "Project not found" }, { status: 404 });
        }

        // Get signed URL for the stored file
        const { data: urlData, error: urlError } = await supabase.storage
            .from("repurposify-uploads")
            .createSignedUrl(storagePath, 3600);

        if (urlError || !urlData?.signedUrl) {
            return Response.json(
                { error: "Failed to access uploaded file" },
                { status: 500 }
            );
        }

        // Fire-and-forget — don't await, return immediately
        // The transcription runs in the background and updates project status
        runTranscription(projectId, urlData.signedUrl, user.id).catch((err) => {
            console.error("[transcribe] Background job failed:", err);
        });

        return Response.json({
            jobId: projectId,
            message: "Transcription started",
        });
    } catch (err) {
        console.error("[POST /api/transcribe]", err);
        return Response.json({ error: "Internal server error" }, { status: 500 });
    }
}
