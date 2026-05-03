/**
 * AI Config — Single source of truth for all AI provider settings.
 * Zero hardcoding. Every value comes from .env.local with sensible defaults.
 * Switching providers = change ONE env var, zero code changes.
 */

function env(key: string, fallback: string): string {
    return process.env[key] ?? fallback;
}

function envNumber(key: string, fallback: number): number {
    const val = process.env[key];
    if (!val) return fallback;
    const parsed = Number(val);
    return isNaN(parsed) ? fallback : parsed;
}

export const aiConfig = {
    transcription: {
        /** Provider: "groq" | "openai" | "deepgram" */
        provider: env("AI_TRANSCRIPTION_PROVIDER", "groq"),
        /** Model identifier */
        model: env("AI_TRANSCRIPTION_MODEL", "whisper-large-v3"),
        /** Max file size in MB */
        maxFileSizeMB: envNumber("MAX_UPLOAD_SIZE_MB", 500),
        /** Max retries on failure */
        maxRetries: envNumber("AI_TRANSCRIPTION_MAX_RETRIES", 3),
        /** Retry delay in ms */
        retryDelayMs: envNumber("AI_TRANSCRIPTION_RETRY_DELAY_MS", 2000),
    },
    generation: {
        /** Provider: "gemini" | "anthropic" | "openai" */
        provider: env("AI_GENERATION_PROVIDER", "gemini"),
        /** Model identifier — gemini-2.5-flash for free launch, upgrade to claude later */
        model: env("AI_GENERATION_MODEL", "gemini-2.5-flash"),
        /** Max tokens per generation */
        maxTokens: envNumber("AI_MAX_TOKENS", 4096),
        /** Temperature (0–1) */
        temperature: envNumber("AI_TEMPERATURE", 0.7),
        /** Max retries on failure */
        maxRetries: envNumber("AI_GENERATION_MAX_RETRIES", 2),
    },
} as const;
