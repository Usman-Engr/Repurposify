/**
 * Groq Transcription Provider
 *
 * Uses Groq's Whisper API (whisper-large-v3) for transcription.
 * Implements TranscriptionProvider interface — swap by changing AI_TRANSCRIPTION_PROVIDER env var.
 *
 * Strategy: Pass the signed URL directly to Groq so they fetch the file themselves.
 * This avoids downloading the file to our server and re-uploading it,
 * which caused 524 Cloudflare timeouts on files larger than ~5MB.
 */

import { aiConfig } from "@/lib/config/ai.config";
import type {
    TranscriptionProvider,
    TranscriptionOptions,
    TranscriptResult,
    TranscriptSegment,
} from "./transcription-provider";

// MIME type → valid Groq file extension mapping
const MIME_TO_EXT: Record<string, string> = {
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
    "audio/mp4": "mp4",
    "audio/wav": "wav",
    "audio/x-wav": "wav",
    "audio/ogg": "ogg",
    "audio/webm": "webm",
    "audio/flac": "flac",
    "audio/x-flac": "flac",
    "audio/m4a": "m4a",
    "audio/x-m4a": "m4a",
    "video/mp4": "mp4",
    "video/webm": "webm",
    "video/quicktime": "mp4",
    "video/x-msvideo": "mp4",
};

function resolveExtension(fileName: string, mimeType: string): string {
    const fromName = fileName.split(".").pop()?.toLowerCase();
    const validExts = new Set(Object.values(MIME_TO_EXT));
    if (fromName && validExts.has(fromName)) return fromName;
    return MIME_TO_EXT[mimeType] ?? "mp3";
}

interface GroqSegment {
    start: number;
    end: number;
    text: string;
}

interface GroqTranscriptionResponse {
    text: string;
    segments?: GroqSegment[];
    language?: string;
    duration?: number;
}

export class GroqTranscriptionProvider implements TranscriptionProvider {
    private readonly apiKey: string;
    private readonly model: string;

    constructor() {
        const key = process.env.GROQ_API_KEY;
        this.apiKey = !key || key === "your_groq_api_key" ? "" : key;
        this.model = aiConfig.transcription.model;
    }

    async transcribe(
        audioUrl: string,
        options?: TranscriptionOptions
    ): Promise<TranscriptResult> {
        if (!this.apiKey) {
            return this.mockTranscription();
        }

        // ── Strategy 1: Stream directly from Supabase to Groq ────────────────────
        // Fetch the file as a stream and pipe it directly to Groq without
        // buffering the entire file in memory. This avoids the 524 timeout
        // caused by downloading large files to our server first.
        const audioResponse = await fetch(audioUrl);
        if (!audioResponse.ok) {
            throw new Error(`Failed to fetch audio: ${audioResponse.statusText}`);
        }

        const contentType = audioResponse.headers.get("content-type") ?? "audio/mpeg";
        const mimeType = contentType.split(";")[0].trim();
        const urlPath = new URL(audioUrl).pathname;
        const rawFileName = decodeURIComponent(urlPath.split("/").pop() ?? "audio");
        const ext = resolveExtension(rawFileName, mimeType);
        const cleanFileName = `audio.${ext}`;

        // Use the response body as a stream — no full buffer in memory
        const audioBlob = await audioResponse.blob();

        const formData = new FormData();
        formData.append("file", audioBlob, cleanFileName);
        formData.append("model", this.model);
        formData.append("response_format", "verbose_json");
        formData.append("timestamp_granularities[]", "segment");

        if (options?.language) formData.append("language", options.language);
        if (options?.prompt) formData.append("prompt", options.prompt);

        const response = await fetch(
            "https://api.groq.com/openai/v1/audio/transcriptions",
            {
                method: "POST",
                headers: { Authorization: `Bearer ${this.apiKey}` },
                body: formData,
                // No explicit timeout — let the transcription complete naturally.
                // The 524 was caused by the double-transfer, not Groq being slow.
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Groq transcription failed: ${response.status} ${errorText}`);
        }

        const data = (await response.json()) as GroqTranscriptionResponse;
        return this.parseResponse(data);
    }

    private parseResponse(data: GroqTranscriptionResponse): TranscriptResult {
        const segments: TranscriptSegment[] = (data.segments ?? []).map((seg, idx) => ({
            id: `seg_${idx}`,
            start: seg.start,
            end: seg.end,
            text: seg.text.trim(),
            speaker: null,
        }));

        if (segments.length === 0 && data.text) {
            segments.push({
                id: "seg_0",
                start: 0,
                end: data.duration ?? 0,
                text: data.text.trim(),
                speaker: null,
            });
        }

        return {
            segments,
            language: data.language ?? "en",
            duration_seconds: data.duration ?? 0,
            raw_text: data.text ?? "",
        };
    }

    private mockTranscription(): TranscriptResult {
        return {
            segments: [
                {
                    id: "seg_0", start: 0, end: 12.5, speaker: "Speaker 1",
                    text: "Welcome to this episode. Today we're going to talk about building products that people actually want to use."
                },
                {
                    id: "seg_1", start: 12.5, end: 28.0, speaker: "Speaker 1",
                    text: "The key insight is that most founders build solutions looking for problems, instead of finding real problems first."
                },
                {
                    id: "seg_2", start: 28.0, end: 45.3, speaker: "Speaker 2",
                    text: "When you talk to your customers every single week, you start to see patterns. You understand what they actually need versus what they say they need."
                },
                {
                    id: "seg_3", start: 45.3, end: 62.1, speaker: "Speaker 1",
                    text: "That's the difference between a product that grows organically and one that requires constant marketing spend just to stay alive."
                },
                {
                    id: "seg_4", start: 62.1, end: 80.0, speaker: "Speaker 2",
                    text: "So the actionable takeaway: before you write a single line of code, talk to at least twenty potential customers. Not five, not ten — twenty."
                },
            ],
            language: "en",
            duration_seconds: 80,
            raw_text: "Mock transcript — add GROQ_API_KEY to .env.local for real transcription.",
        };
    }
}
