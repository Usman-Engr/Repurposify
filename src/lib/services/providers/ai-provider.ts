/**
 * AI Generation Provider Interface
 *
 * All generation providers must implement this interface.
 * Switching providers = change AI_GENERATION_PROVIDER env var, zero code changes.
 */

export interface CompletionParams {
    prompt: string;
    maxTokens: number;
    temperature: number;
    systemPrompt?: string;
}

export interface CompletionResult {
    content: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
}

export interface AIProvider {
    complete(params: CompletionParams): Promise<CompletionResult>;
}

// ─── Factory ──────────────────────────────────────────────────────────────────

export async function createAIProvider(provider: string): Promise<AIProvider> {
    switch (provider) {
        case "gemini": {
            const { GeminiProvider } = await import("./gemini-generation");
            return new GeminiProvider();
        }
        case "anthropic": {
            const { AnthropicProvider } = await import("./anthropic-generation");
            return new AnthropicProvider();
        }
        case "openai": {
            // OpenAI provider — same interface, add implementation when needed
            console.warn("OpenAI provider not yet implemented, falling back to Gemini");
            const { GeminiProvider } = await import("./gemini-generation");
            return new GeminiProvider();
        }
        default:
            console.warn(`Unknown generation provider "${provider}", falling back to Gemini`);
            const { GeminiProvider } = await import("./gemini-generation");
            return new GeminiProvider();
    }
}
