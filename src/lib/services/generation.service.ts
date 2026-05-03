/**
 * Generation Service — Orchestrator
 *
 * Step 1: Context mapping — extract core narrative from transcript
 * Step 2: Load brand voice from user profile
 * Step 3: Parallel generation for each selected platform
 * Step 4: Output validation and auto-fix
 * Step 5: Save results to DB
 */

import { aiConfig } from "@/lib/config/ai.config";
import { platformsConfig } from "@/lib/config/platforms.config";
import { createAIProvider } from "./providers/ai-provider";
import { PromptBuilder, buildContextMappingPrompt, type CoreNarrative } from "@/lib/prompts/builder";
import { validateOutput } from "./validation.service";
import { createClient } from "@/utils/supabase/server";
import type { BrandVoice, GeneratedContent, TranscriptData } from "@/lib/types/database";

export interface GenerationRequest {
    projectId: string;
    userId: string;
    platformIds: string[];
    transcript: TranscriptData;
    brandVoice?: BrandVoice;
    tone?: string;
}

export interface GenerationProgress {
    platformId: string;
    status: "pending" | "generating" | "done" | "error";
    content?: string;
    error?: string;
}

export interface GenerationResult {
    success: boolean;
    generatedContent?: GeneratedContent;
    error?: string;
}

// ─── Context Mapping ──────────────────────────────────────────────────────────

export async function extractCoreNarrative(
    transcript: TranscriptData
): Promise<CoreNarrative> {
    const provider = await createAIProvider(aiConfig.generation.provider);
    const rawText = transcript.segments.map((s) => s.text).join(" ");
    const prompt = buildContextMappingPrompt(rawText);

    const result = await provider.complete({
        prompt,
        maxTokens: 1024,
        temperature: 0.3, // Low temperature for factual extraction
    });

    try {
        // Strip markdown code blocks if present
        const cleaned = result.content
            .replace(/^```json\s*/i, "")
            .replace(/^```\s*/i, "")
            .replace(/\s*```$/i, "")
            .trim();

        return JSON.parse(cleaned) as CoreNarrative;
    } catch {
        // Fallback if JSON parsing fails
        return {
            summary: rawText.slice(0, 300),
            keyPoints: ["Key insight from the content"],
            keyQuotes: [],
            toneAnalysis: "conversational",
            targetAudience: "general audience",
        };
    }
}

// ─── Main Generation Orchestrator ─────────────────────────────────────────────

export async function runGeneration(
    request: GenerationRequest,
    onProgress?: (progress: GenerationProgress) => void
): Promise<GenerationResult> {
    const supabase = await createClient();

    try {
        // Mark as generating
        await supabase
            .from("projects")
            .update({ status: "generating", updated_at: new Date().toISOString() })
            .eq("id", request.projectId)
            .eq("user_id", request.userId);

        // Step 1: Extract core narrative
        const coreNarrative = await extractCoreNarrative(request.transcript);

        // Step 2: Generate for each platform in parallel
        const provider = await createAIProvider(aiConfig.generation.provider);
        const tone = request.tone ?? request.brandVoice?.tone ?? "professional";

        const generationTasks = request.platformIds.map(async (platformId) => {
            const platform = platformsConfig[platformId];
            if (!platform) return null;

            onProgress?.({ platformId, status: "generating" });

            try {
                const prompt = new PromptBuilder()
                    .withRole("content_strategist")
                    .withPlatform(platform)
                    .withContext(coreNarrative)
                    .withTone(tone)
                    .withBrandVoice(request.brandVoice)
                    .withOutputInstructions(platform)
                    .build();

                const result = await provider.complete({
                    prompt,
                    maxTokens: aiConfig.generation.maxTokens,
                    temperature: aiConfig.generation.temperature,
                });

                // Step 4: Validate and auto-fix output
                const validation = validateOutput(result.content, platform);

                onProgress?.({ platformId, status: "done", content: validation.content });

                return {
                    platformId,
                    content: validation.content,
                    metadata: {
                        charCount: validation.content.length,
                        wordCount: validation.content.split(/\s+/).length,
                        generatedAt: new Date().toISOString(),
                        modelUsed: result.model,
                        validated: validation.valid,
                        validationFixes: validation.fixes,
                    },
                };
            } catch (err) {
                const error = err instanceof Error ? err.message : "Generation failed";
                onProgress?.({ platformId, status: "error", error });
                return null;
            }
        });

        const results = await Promise.all(generationTasks);

        // Build generated content map
        const generatedContent: GeneratedContent = {};
        for (const result of results) {
            if (result) {
                generatedContent[result.platformId] = {
                    platformId: result.platformId,
                    content: result.content,
                    metadata: result.metadata,
                };
            }
        }

        // Step 5: Save to DB and mark completed
        await supabase
            .from("projects")
            .update({
                status: "completed",
                generated_content: generatedContent,
                updated_at: new Date().toISOString(),
            })
            .eq("id", request.projectId)
            .eq("user_id", request.userId);

        return { success: true, generatedContent };
    } catch (err) {
        const error = err instanceof Error ? err.message : "Generation failed";

        await supabase
            .from("projects")
            .update({
                status: "failed",
                error_message: error,
                updated_at: new Date().toISOString(),
            })
            .eq("id", request.projectId)
            .eq("user_id", request.userId);

        return { success: false, error };
    }
}
