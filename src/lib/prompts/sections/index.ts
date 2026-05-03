/**
 * Prompt Sections — Composable building blocks for AI prompts.
 * Each section is a pure function: (data) => string
 * The PromptBuilder assembles them in order.
 */

import type { PlatformConfig } from "@/lib/config/platforms.config";
import type { BrandVoice } from "@/lib/types/database";

export interface CoreNarrative {
    summary: string;
    keyPoints: string[];
    keyQuotes: string[];
    toneAnalysis: string;
    targetAudience: string;
}

// ─── Section builders ─────────────────────────────────────────────────────────

export function roleSection(role: string): string {
    const roles: Record<string, string> = {
        content_strategist:
            "You are an expert content strategist who transforms long-form audio/video content into highly engaging platform-native posts. You understand each platform's unique culture, algorithm, and audience expectations.",
        context_mapper:
            "You are an expert at analyzing transcripts and extracting the core narrative, key insights, memorable quotes, and audience-relevant themes.",
    };
    return roles[role] ?? roles.content_strategist;
}

export function platformSection(platform: PlatformConfig): string {
    const lines = [
        `## Target Platform: ${platform.label}`,
        `Output format: ${platform.outputFormat}`,
        platform.maxChars
            ? `Character limit: ${platform.maxChars} chars per unit`
            : "No strict character limit",
        "",
        "## Platform Rules (follow strictly):",
        ...platform.formatRules.map((r) => `- ${r}`),
    ];
    return lines.join("\n");
}

export function contextSection(narrative: CoreNarrative): string {
    return [
        "## Source Content Summary",
        narrative.summary,
        "",
        "## Key Points",
        ...narrative.keyPoints.map((p) => `- ${p}`),
        "",
        "## Memorable Quotes",
        ...narrative.keyQuotes.map((q) => `"${q}"`),
        "",
        `## Tone of Original Content: ${narrative.toneAnalysis}`,
        `## Target Audience: ${narrative.targetAudience}`,
    ].join("\n");
}

export function brandVoiceSection(voice: BrandVoice): string {
    const lines = ["## Brand Voice Requirements"];

    if (voice.tone) lines.push(`Tone: ${voice.tone}`);

    if (voice.vocabulary.length > 0) {
        lines.push(`Use these terms naturally: ${voice.vocabulary.join(", ")}`);
    }

    if (voice.avoidWords.length > 0) {
        lines.push(`Never use: ${voice.avoidWords.join(", ")}`);
    }

    if (voice.writingStyleExamples.length > 0) {
        lines.push("", "Writing style examples (match this voice):");
        voice.writingStyleExamples.forEach((ex) => lines.push(`"${ex}"`));
    }

    return lines.join("\n");
}

export function toneSection(tone: string): string {
    const toneGuides: Record<string, string> = {
        professional: "Write in a professional, authoritative tone. Use precise language. Avoid slang.",
        casual: "Write in a casual, friendly tone. Use conversational language. Contractions are fine.",
        provocative: "Write in a bold, provocative tone. Challenge assumptions. Make strong claims backed by the content.",
        educational: "Write in a clear, educational tone. Explain concepts simply. Use analogies.",
        "thought-leadership": "Write as a thought leader. Share unique perspectives. Connect ideas to broader trends.",
        conversational: "Write like you're talking to a friend. Warm, approachable, genuine.",
        inspirational: "Write in an uplifting, motivational tone. Focus on possibility and action.",
        entertaining: "Write to entertain first, inform second. Use humor and energy.",
        storytelling: "Lead with a story. Make it personal and relatable before delivering the insight.",
        analytical: "Write analytically. Present data and reasoning. Be thorough and precise.",
        personal: "Write in first person. Share personal perspective. Be vulnerable and authentic.",
    };

    return `## Tone: ${toneGuides[tone] ?? toneGuides.professional}`;
}

export function outputInstructionSection(platform: PlatformConfig): string {
    const instructions: Record<string, string> = {
        thread: `Output a numbered thread (1/ 2/ 3/ ...). Each tweet max ${platform.maxChars} chars. Aim for ${platform.threadLength?.default ?? 8} tweets. Return ONLY the tweets, one per line, numbered.`,
        single: `Output a single post. ${platform.maxChars ? `Max ${platform.maxChars} chars.` : ""} Return ONLY the post content.`,
        article: "Output a full article with markdown headings (## and ###). Return ONLY the article content.",
        script: "Output a video script with [visual cues] in brackets. Return ONLY the script.",
        email: "Output the email content with a suggested subject line at the top (Subject: ...). Return ONLY the email.",
    };

    return `## Output Instructions\n${instructions[platform.outputFormat] ?? instructions.single}`;
}
