/**
 * PromptBuilder — Composable prompt engine.
 *
 * Platform rules are DATA. Prompts are COMPOSED, not written.
 * Switching tone, platform, or brand voice = change config, zero code changes.
 *
 * Usage:
 *   const prompt = new PromptBuilder()
 *     .withRole("content_strategist")
 *     .withPlatform(platformsConfig.twitter)
 *     .withContext(coreNarrative)
 *     .withTone("casual")
 *     .withBrandVoice(userBrandVoice)
 *     .build();
 */

import type { PlatformConfig } from "@/lib/config/platforms.config";
import type { BrandVoice } from "@/lib/types/database";
import {
    roleSection,
    platformSection,
    contextSection,
    brandVoiceSection,
    toneSection,
    outputInstructionSection,
    type CoreNarrative,
} from "./sections";

export type { CoreNarrative };

export class PromptBuilder {
    private sections: string[] = [];

    withRole(role: string): this {
        this.sections.push(roleSection(role));
        return this;
    }

    withPlatform(platform: PlatformConfig): this {
        this.sections.push(platformSection(platform));
        return this;
    }

    withContext(narrative: CoreNarrative): this {
        this.sections.push(contextSection(narrative));
        return this;
    }

    withTone(tone: string): this {
        this.sections.push(toneSection(tone));
        return this;
    }

    withBrandVoice(voice: BrandVoice | undefined): this {
        if (voice) {
            this.sections.push(brandVoiceSection(voice));
        }
        return this;
    }

    withOutputInstructions(platform: PlatformConfig): this {
        this.sections.push(outputInstructionSection(platform));
        return this;
    }

    build(): string {
        return this.sections.join("\n\n---\n\n");
    }
}

// ─── Context Mapping Prompt ───────────────────────────────────────────────────

export function buildContextMappingPrompt(transcriptText: string): string {
    return `You are an expert content analyst. Analyze the following transcript and extract the core narrative.

Return a JSON object with exactly this structure:
{
  "summary": "2-3 sentence summary of the main topic and key message",
  "keyPoints": ["point 1", "point 2", "point 3", "point 4", "point 5"],
  "keyQuotes": ["exact quote 1", "exact quote 2", "exact quote 3"],
  "toneAnalysis": "description of the speaker's tone and style",
  "targetAudience": "who this content is most relevant for"
}

Return ONLY valid JSON. No markdown, no explanation.

## Transcript:
${transcriptText.slice(0, 30000)}`; // MED-3 FIX: 30K chars covers ~30 min podcast (Gemini supports 1M tokens)
}
