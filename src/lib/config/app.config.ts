/**
 * App Config — Single source of truth for application-level settings.
 * All tunables live here. Never hardcode these values elsewhere.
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

// ─── Analytics ───────────────────────────────────────────────────────────────

export const analyticsConfig = {
    /** Provider: "posthog" | "custom" | "none" */
    provider: env("ANALYTICS_PROVIDER", "none"),
    /** PostHog or custom endpoint URL */
    endpointUrl: env("ANALYTICS_ENDPOINT_URL", ""),
    /** PostHog public API key */
    publicKey: env("NEXT_PUBLIC_ANALYTICS_KEY", ""),
    /** Disable analytics in development by default */
    enabledInDev: env("ANALYTICS_ENABLE_IN_DEV", "false") === "true",
} as const;

// ─── File Limits ─────────────────────────────────────────────────────────────

export const fileLimits = {
    /** Max upload size in MB for free tier */
    freeMaxMB: envNumber("MAX_UPLOAD_SIZE_MB", 500),
    /** Max upload size in MB for paid tiers */
    paidMaxMB: envNumber("MAX_UPLOAD_SIZE_PAID_MB", 2048),
    /** Accepted MIME types */
    acceptedTypes: [
        "audio/mpeg",
        "audio/mp4",
        "audio/wav",
        "audio/ogg",
        "audio/webm",
        "video/mp4",
        "video/webm",
        "video/quicktime",
        "video/x-msvideo",
    ],
    /** Accepted file extensions (for UI display) */
    acceptedExtensions: [".mp3", ".mp4", ".wav", ".ogg", ".webm", ".mov", ".avi"],
} as const;

// ─── Quota Defaults (free tier) ──────────────────────────────────────────────

export const quotaDefaults = {
    free: {
        minutesTotal: envNumber("FREE_QUOTA_MINUTES", 30),
        projectsTotal: envNumber("FREE_QUOTA_PROJECTS", 3),
    },
    pro: {
        minutesTotal: envNumber("PRO_QUOTA_MINUTES", 600),
        projectsTotal: envNumber("PRO_QUOTA_PROJECTS", 100),
    },
    enterprise: {
        minutesTotal: envNumber("ENTERPRISE_QUOTA_MINUTES", 99999),
        projectsTotal: envNumber("ENTERPRISE_QUOTA_PROJECTS", 99999),
    },
} as const;

// ─── Site ─────────────────────────────────────────────────────────────────────

export const siteConfig = {
    name: "Repurposify",
    tagline: "1 Video in. 10 Viral Posts out.",
    description:
        "Transform your long-form videos, podcasts, and webinars into platform-optimized content for Twitter, LinkedIn, TikTok, and 7 more platforms.",
    url: env("NEXT_PUBLIC_SITE_URL", "http://localhost:3000"),
} as const;
