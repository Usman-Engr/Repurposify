/**
 * Transcription Service — Orchestrator
 *
 * Handles provider selection, retry logic, and saving results to DB.
 * Uses the factory pattern: switch provider by changing ONE env var.
 */

import { aiConfig } from "@/lib/config/ai.config";
import { GroqTranscriptionProvider } from "./providers/groq-transcription";
import type { TranscriptionProvider, TranscriptResult } from "./providers/transcription-provider";
import { createClient } from "@/utils/supabase/server";

// ─── Provider Factory ─────────────────────────────────────────────────────────

function createTranscriptionProvider(): TranscriptionProvider {
    const provider = aiConfig.transcription.provider;

    switch (provider) {
        case "groq":
            return new GroqTranscriptionProvider();
        case "openai":
            // OpenAI provider — same interface, swap in Phase 3+ if needed
            return new GroqTranscriptionProvider(); // Falls back to Groq until OpenAI provider is built
        default:
            console.warn(`Unknown transcription provider "${provider}", falling back to Groq`);
            return new GroqTranscriptionProvider();
    }
}

// ─── Retry Helper ─────────────────────────────────────────────────────────────

async function withRetry<T>(
    fn: () => Promise<T>,
    maxRetries: number,
    delayMs: number,
    label: string
): Promise<T> {
    let lastError: Error = new Error("Unknown error");

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (err) {
            lastError = err instanceof Error ? err : new Error(String(err));
            console.error(`[${label}] Attempt ${attempt}/${maxRetries} failed:`, lastError.message);

            if (attempt < maxRetries) {
                await new Promise((resolve) => setTimeout(resolve, delayMs * attempt));
            }
        }
    }

    throw lastError;
}

// ─── Main Service ─────────────────────────────────────────────────────────────

export interface TranscriptionJobResult {
    success: boolean;
    transcript?: TranscriptResult;
    error?: string;
}

/**
 * Run transcription for a project.
 * Updates project status in DB throughout the process.
 */
export async function runTranscription(
    projectId: string,
    audioUrl: string,
    userId: string
): Promise<TranscriptionJobResult> {
    const supabase = await createClient();

    try {
        // Mark as transcribing
        await supabase
            .from("projects")
            .update({
                status: "transcribing",
                updated_at: new Date().toISOString(),
            })
            .eq("id", projectId)
            .eq("user_id", userId);

        // Run transcription with retry
        const provider = createTranscriptionProvider();
        const transcript = await withRetry(
            () => provider.transcribe(audioUrl),
            aiConfig.transcription.maxRetries,
            aiConfig.transcription.retryDelayMs,
            "transcription"
        );

        // Save transcript to DB and update status to 'editing'
        const { error: updateError } = await supabase
            .from("projects")
            .update({
                status: "editing",
                transcript: {
                    segments: transcript.segments,
                    language: transcript.language,
                    duration_seconds: transcript.duration_seconds,
                },
                source_duration_seconds: Math.round(transcript.duration_seconds),
                updated_at: new Date().toISOString(),
            })
            .eq("id", projectId)
            .eq("user_id", userId);

        if (updateError) {
            throw new Error(`Failed to save transcript: ${updateError.message}`);
        }

        // Update minutes_used quota
        const minutesUsed = Math.ceil(transcript.duration_seconds / 60);
        const { data: quota } = await supabase
            .from("user_quotas")
            .select("minutes_used")
            .eq("user_id", userId)
            .single();

        if (quota) {
            await supabase
                .from("user_quotas")
                .update({ minutes_used: quota.minutes_used + minutesUsed })
                .eq("user_id", userId);
        }

        return { success: true, transcript };
    } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Transcription failed";

        // Mark project as failed
        await supabase
            .from("projects")
            .update({
                status: "failed",
                error_message: errorMessage,
                updated_at: new Date().toISOString(),
            })
            .eq("id", projectId)
            .eq("user_id", userId);

        return { success: false, error: errorMessage };
    }
}
