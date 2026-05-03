/**
 * POST /api/generate
 *
 * Triggers AI content generation for selected platforms.
 * Streams progress events back to the client via Server-Sent Events.
 */

// Allow up to 300s for multi-platform generation (10 platforms × ~20s each)
export const maxDuration = 300;

import { type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { runGeneration, type GenerationProgress } from "@/lib/services/generation.service";
import type { TranscriptData, BrandVoice } from "@/lib/types/database";

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json() as {
            projectId?: string;
            platformIds?: string[];
            tone?: string;
        };

        const { projectId, platformIds, tone } = body;

        if (!projectId || !platformIds?.length) {
            return Response.json(
                { error: "projectId and platformIds are required" },
                { status: 400 }
            );
        }

        // Fetch project + user brand voice
        const [projectResult, profileResult] = await Promise.all([
            supabase
                .from("projects")
                .select("id, transcript, status")
                .eq("id", projectId)
                .eq("user_id", user.id)
                .single(),
            supabase
                .from("profiles")
                .select("preferences")
                .eq("id", user.id)
                .single(),
        ]);

        if (projectResult.error || !projectResult.data) {
            return Response.json({ error: "Project not found" }, { status: 404 });
        }

        if (!projectResult.data.transcript) {
            return Response.json({ error: "Project has no transcript" }, { status: 400 });
        }

        const brandVoice = (profileResult.data?.preferences as { brandVoice?: BrandVoice })?.brandVoice;

        // Stream progress via SSE
        const encoder = new TextEncoder();
        const stream = new ReadableStream({
            async start(controller) {
                function sendEvent(data: GenerationProgress | { type: string;[key: string]: unknown }) {
                    const payload = `data: ${JSON.stringify(data)}\n\n`;
                    controller.enqueue(encoder.encode(payload));
                }

                try {
                    const result = await runGeneration(
                        {
                            projectId,
                            userId: user.id,
                            platformIds,
                            transcript: projectResult.data.transcript as TranscriptData,
                            brandVoice,
                            tone,
                        },
                        (progress) => sendEvent(progress)
                    );

                    sendEvent({ type: "complete", success: result.success, error: result.error });
                } catch (err) {
                    const error = err instanceof Error ? err.message : "Generation failed";
                    sendEvent({ type: "error", error });
                } finally {
                    controller.close();
                }
            },
        });

        return new Response(stream, {
            headers: {
                "Content-Type": "text/event-stream",
                "Cache-Control": "no-cache",
                Connection: "keep-alive",
            },
        });
    } catch (err) {
        console.error("[POST /api/generate]", err);
        return Response.json({ error: "Internal server error" }, { status: 500 });
    }
}
