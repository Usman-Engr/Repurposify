/**
 * Validation Service — Post-generation output validator.
 *
 * Programmatically enforces platform constraints after AI generation.
 * Auto-fixes where possible, flags issues for user review.
 */

import type { PlatformConfig } from "@/lib/config/platforms.config";

export interface ValidationResult {
    valid: boolean;
    content: string;
    fixes: string[];
    warnings: string[];
}

export function validateOutput(
    content: string,
    platform: PlatformConfig
): ValidationResult {
    const fixes: string[] = [];
    const warnings: string[] = [];
    let processed = content.trim();

    switch (platform.outputFormat) {
        case "thread":
            processed = validateThread(processed, platform, fixes, warnings);
            break;
        case "single":
            processed = validateSingle(processed, platform, fixes, warnings);
            break;
        case "article":
            processed = validateArticle(processed, platform, fixes, warnings);
            break;
        case "script":
            // Scripts are flexible — just trim
            processed = processed.trim();
            break;
        case "email":
            processed = validateEmail(processed, platform, fixes, warnings);
            break;
    }

    return {
        valid: fixes.length === 0,
        content: processed,
        fixes,
        warnings,
    };
}

// ─── Format validators ────────────────────────────────────────────────────────

function validateThread(
    content: string,
    platform: PlatformConfig,
    fixes: string[],
    warnings: string[]
): string {
    if (!platform.maxChars) return content;

    const lines = content.split("\n").filter((l) => l.trim());
    const tweets: string[] = [];
    let current = "";

    // Group lines into tweets (numbered entries like "1/" or blank-line separated)
    for (const line of lines) {
        const isTweetStart = /^\d+\//.test(line.trim());
        if (isTweetStart && current.trim()) {
            tweets.push(current.trim());
            current = line;
        } else {
            current = current ? `${current}\n${line}` : line;
        }
    }
    if (current.trim()) tweets.push(current.trim());

    // If no numbered tweets found, split by double newlines
    const finalTweets = tweets.length > 1 ? tweets : content.split(/\n\n+/).filter((t) => t.trim());

    // Enforce char limit per tweet
    const validated = finalTweets.map((tweet, idx) => {
        if (tweet.length > platform.maxChars!) {
            const truncated = tweet.slice(0, platform.maxChars! - 3) + "...";
            fixes.push(`Tweet ${idx + 1} truncated from ${tweet.length} to ${platform.maxChars} chars`);
            return truncated;
        }
        return tweet;
    });

    // Check thread length
    const { min = 3, max = 15 } = platform.threadLength ?? {};
    if (validated.length < min) {
        warnings.push(`Thread has ${validated.length} tweets (minimum recommended: ${min})`);
    }
    if (validated.length > max) {
        warnings.push(`Thread has ${validated.length} tweets (maximum recommended: ${max})`);
    }

    return validated.join("\n\n");
}

function validateSingle(
    content: string,
    platform: PlatformConfig,
    fixes: string[],
    _warnings: string[]
): string {
    if (!platform.maxChars) return content;

    if (content.length > platform.maxChars) {
        // Try to trim at a sentence boundary
        const trimmed = trimAtSentence(content, platform.maxChars);
        fixes.push(`Post trimmed from ${content.length} to ${trimmed.length} chars (limit: ${platform.maxChars})`);
        return trimmed;
    }

    return content;
}

function validateArticle(
    content: string,
    platform: PlatformConfig,
    _fixes: string[],
    warnings: string[]
): string {
    // Check for headings
    if (!content.includes("##")) {
        warnings.push("Article has no headings — consider adding ## H2 headings for structure");
    }

    // Check length
    const wordCount = content.split(/\s+/).length;
    if (wordCount < 300) {
        warnings.push(`Article is short (${wordCount} words) — consider expanding`);
    }

    return content;
}

function validateEmail(
    content: string,
    _platform: PlatformConfig,
    _fixes: string[],
    warnings: string[]
): string {
    if (!content.toLowerCase().startsWith("subject:")) {
        warnings.push("Email is missing a subject line — add 'Subject: ...' at the top");
    }
    return content;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function trimAtSentence(text: string, maxChars: number): string {
    if (text.length <= maxChars) return text;

    const truncated = text.slice(0, maxChars);
    const lastSentence = Math.max(
        truncated.lastIndexOf(". "),
        truncated.lastIndexOf("! "),
        truncated.lastIndexOf("? ")
    );

    if (lastSentence > maxChars * 0.7) {
        return truncated.slice(0, lastSentence + 1).trim();
    }

    return truncated.slice(0, maxChars - 3).trim() + "...";
}
