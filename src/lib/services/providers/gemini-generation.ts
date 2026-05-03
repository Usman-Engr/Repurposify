/**
 * Gemini Generation Provider
 *
 * Uses Google's Gemini API for content generation.
 * Free tier: 15 RPM, 1M tokens/day — perfect for launch.
 * Implements AIProvider interface — swap by changing AI_GENERATION_PROVIDER env var.
 */

import { aiConfig } from "@/lib/config/ai.config";
import type { AIProvider, CompletionParams, CompletionResult } from "./ai-provider";

interface GeminiContent {
    parts: Array<{ text: string }>;
    role: "user" | "model";
}

interface GeminiResponse {
    candidates: Array<{
        content: { parts: Array<{ text: string }> };
        finishReason: string;
    }>;
    usageMetadata?: {
        promptTokenCount: number;
        candidatesTokenCount: number;
    };
    modelVersion?: string;
}

export class GeminiProvider implements AIProvider {
    private readonly apiKey: string;
    private readonly model: string;
    private readonly apiBaseUrl = "https://generativelanguage.googleapis.com/v1beta";

    constructor() {
        const key = process.env.GOOGLE_GEMINI_API_KEY;
        this.apiKey = !key || key === "your_gemini_api_key" ? "" : key;
        this.model = aiConfig.generation.model;
    }

    get isMockMode(): boolean {
        return !this.apiKey;
    }

    async complete(params: CompletionParams): Promise<CompletionResult> {
        if (this.isMockMode) {
            return this.mockCompletion(params);
        }

        const contents: GeminiContent[] = [
            { role: "user", parts: [{ text: params.prompt }] },
        ];

        const body = {
            contents,
            generationConfig: {
                maxOutputTokens: params.maxTokens,
                temperature: params.temperature,
            },
            ...(params.systemPrompt
                ? { systemInstruction: { parts: [{ text: params.systemPrompt }] } }
                : {}),
        };

        const url = `${this.apiBaseUrl}/models/${this.model}:generateContent?key=${this.apiKey}`;

        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Gemini API error: ${response.status} ${errorText}`);
        }

        const data = (await response.json()) as GeminiResponse;
        const content = data.candidates?.[0]?.content?.parts
            ?.map((p) => p.text)
            .join("") ?? "";

        return {
            content,
            model: data.modelVersion ?? this.model,
            inputTokens: data.usageMetadata?.promptTokenCount ?? 0,
            outputTokens: data.usageMetadata?.candidatesTokenCount ?? 0,
        };
    }

    private mockCompletion(params: CompletionParams): CompletionResult {
        const prompt = params.prompt.toLowerCase();

        let content = "";

        if (prompt.includes("twitter") || prompt.includes("thread")) {
            content = `1/ The most powerful insight from this content: simplicity always wins.\n\n2/ Here's what the data shows: the best solutions aren't complex. They're ruthlessly simple.\n\n3/ The framework:\n→ Find the core problem\n→ Strip away everything else\n→ Execute with focus\n\n4/ Most people add when they should subtract. Features, meetings, complexity — all noise.\n\n5/ Constraints breed creativity. When you have less, you find the elegant path.\n\n6/ Your action step: pick your most complex project. What's the ONE thing that matters? Do that.\n\n7/ Follow for more frameworks on building things that work. 🧵`;
        } else if (prompt.includes("linkedin")) {
            content = `The most underrated skill in business? Knowing what NOT to do.\n\nI spent years adding complexity to everything. More features. More processes.\n\nThen I learned the operators' secret:\n\nThey don't ask "what should we add?"\nThey ask "what can we remove?"\n\nThe framework I use now:\n\n→ List everything you're doing\n→ Find the 20% driving 80% of results\n→ Cut the rest ruthlessly\n\nEvery time I've applied this, results improved in 30 days.\n\nWhat could you remove this week to become more effective?`;
        } else if (prompt.includes("context") || prompt.includes("narrative") || prompt.includes("json")) {
            content = JSON.stringify({
                summary: "Content explores simplicity as a competitive advantage in business, arguing that subtraction outperforms addition.",
                keyPoints: [
                    "Simplicity outperforms complexity in execution",
                    "Most default to addition when subtraction serves better",
                    "Constraints force creative, elegant solutions",
                    "The 80/20 principle: 20% of efforts drive 80% of results",
                    "Prioritization is a learnable skill",
                ],
                keyQuotes: [
                    "Most people skip step 2 — they add features, complexity, and noise",
                    "Constraints breed creativity",
                    "The best operators ask what to remove, not what to add",
                ],
                toneAnalysis: "Conversational and direct, teaching tone with frameworks.",
                targetAudience: "Entrepreneurs, product managers, and knowledge workers.",
            });
        } else {
            content = `[Mock content — add GOOGLE_GEMINI_API_KEY to .env.local for real generation]\n\nThis is placeholder content generated in mock mode.`;
        }

        return {
            content,
            model: `${this.model}-mock`,
            inputTokens: 0,
            outputTokens: 0,
        };
    }
}
