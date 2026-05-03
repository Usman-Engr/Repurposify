/**
 * Platforms Config — All 10 platform definitions as DATA, not code.
 * Adding a new platform = add a config entry, zero code changes.
 * All rules, limits, and format specs live here.
 */

export interface PlatformConfig {
    id: string;
    label: string;
    emoji: string;
    description: string;
    maxChars: number | null;
    threadLength?: { min: number; max: number; default: number };
    formatRules: string[];
    toneOptions: string[];
    outputFormat: "thread" | "single" | "article" | "script" | "email";
}

export const platformsConfig: Record<string, PlatformConfig> = {
    twitter: {
        id: "twitter",
        label: "Twitter / X",
        emoji: "𝕏",
        description: "Thread of tweets",
        maxChars: 280,
        threadLength: { min: 3, max: 15, default: 8 },
        outputFormat: "thread",
        formatRules: [
            "Each tweet must be self-contained and valuable standalone",
            "First tweet is the hook — must stop the scroll",
            "Last tweet is a clear CTA",
            "Use line breaks for readability",
            "No hashtags in thread body — only in the last tweet if needed",
            "Number each tweet: 1/ 2/ 3/ etc.",
        ],
        toneOptions: ["professional", "casual", "provocative", "educational"],
    },
    linkedin: {
        id: "linkedin",
        label: "LinkedIn",
        emoji: "in",
        description: "Professional post",
        maxChars: 3000,
        outputFormat: "single",
        formatRules: [
            "Start with a strong hook in the first line (visible before 'see more')",
            "Use short paragraphs — max 3 lines each",
            "Include a clear insight or lesson",
            "End with a question to drive comments",
            "Professional but human tone",
            "Use line breaks between paragraphs",
        ],
        toneOptions: ["professional", "thought-leadership", "educational", "storytelling"],
    },
    instagram: {
        id: "instagram",
        label: "Instagram",
        emoji: "📸",
        description: "Caption + hashtags",
        maxChars: 2200,
        outputFormat: "single",
        formatRules: [
            "First line is the hook — must grab attention",
            "Use emojis naturally throughout",
            "Break into short paragraphs",
            "Include 5-10 relevant hashtags at the end",
            "End with a CTA (save, share, comment)",
        ],
        toneOptions: ["casual", "inspirational", "educational", "entertaining"],
    },
    tiktok: {
        id: "tiktok",
        label: "TikTok",
        emoji: "♪",
        description: "Video script",
        maxChars: 2200,
        outputFormat: "script",
        formatRules: [
            "Hook in the first 3 seconds — state the payoff immediately",
            "Fast-paced, punchy sentences",
            "Include on-screen text suggestions in [brackets]",
            "End with a strong CTA (follow, comment, share)",
            "Conversational and energetic tone",
            "Target 60-90 second video length",
        ],
        toneOptions: ["entertaining", "educational", "casual", "provocative"],
    },
    youtube_shorts: {
        id: "youtube_shorts",
        label: "YouTube Shorts",
        emoji: "▶",
        description: "Short video script",
        maxChars: 2200,
        outputFormat: "script",
        formatRules: [
            "Hook in first 3 seconds — ask a question or make a bold claim",
            "Structure: Hook → Content → CTA",
            "Include [visual cue] suggestions in brackets",
            "End with subscribe CTA",
            "Target 45-60 second length",
            "Clear, direct language",
        ],
        toneOptions: ["educational", "entertaining", "professional", "casual"],
    },
    blog: {
        id: "blog",
        label: "Blog Post",
        emoji: "✍",
        description: "Long-form article",
        maxChars: null,
        outputFormat: "article",
        formatRules: [
            "Start with a compelling introduction that states the problem",
            "Use H2 and H3 headings to structure content",
            "Include a TL;DR or key takeaways section",
            "Use bullet points and numbered lists for scanability",
            "End with a conclusion and CTA",
            "Target 800-1500 words",
            "SEO-friendly: include the main topic in headings",
        ],
        toneOptions: ["professional", "educational", "conversational", "thought-leadership"],
    },
    newsletter: {
        id: "newsletter",
        label: "Newsletter",
        emoji: "✉",
        description: "Email newsletter",
        maxChars: null,
        outputFormat: "email",
        formatRules: [
            "Start with a personal greeting and brief intro",
            "Use a clear subject line suggestion at the top",
            "Break into 2-3 digestible sections with headers",
            "Include one main insight or story",
            "End with a clear CTA and sign-off",
            "Conversational, like writing to a friend",
            "Target 400-600 words",
        ],
        toneOptions: ["conversational", "professional", "educational", "personal"],
    },
    facebook: {
        id: "facebook",
        label: "Facebook",
        emoji: "f",
        description: "Facebook post",
        maxChars: 63206,
        outputFormat: "single",
        formatRules: [
            "Start with a relatable hook or question",
            "Tell a story or share a personal insight",
            "Use emojis sparingly",
            "Encourage engagement with a question at the end",
            "Keep it conversational and community-focused",
            "Target 100-300 words for best engagement",
        ],
        toneOptions: ["conversational", "storytelling", "educational", "casual"],
    },
    reddit: {
        id: "reddit",
        label: "Reddit",
        emoji: "r/",
        description: "Reddit post",
        maxChars: 40000,
        outputFormat: "article",
        formatRules: [
            "Title must be clear and specific — no clickbait",
            "Start with context: who you are and why this matters",
            "Use Reddit markdown: **bold**, *italic*, bullet points",
            "Be genuinely helpful — Redditors hate promotional content",
            "Include a TL;DR at the end",
            "Suggest the most relevant subreddit at the top",
        ],
        toneOptions: ["educational", "conversational", "analytical", "casual"],
    },
    threads: {
        id: "threads",
        label: "Threads",
        emoji: "@",
        description: "Threads post",
        maxChars: 500,
        outputFormat: "single",
        formatRules: [
            "Conversational and authentic tone",
            "One clear idea per post",
            "Can be a single post or a short thread",
            "No hashtags needed",
            "Engage with a question or opinion",
        ],
        toneOptions: ["casual", "conversational", "educational", "provocative"],
    },
} as const;

/** Ordered list of platform IDs for consistent display */
export const platformOrder = [
    "twitter",
    "linkedin",
    "instagram",
    "tiktok",
    "youtube_shorts",
    "blog",
    "newsletter",
    "facebook",
    "reddit",
    "threads",
] as const;

export type PlatformId = keyof typeof platformsConfig;
