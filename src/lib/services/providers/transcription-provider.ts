/**
 * Transcription Provider Interface
 *
 * All transcription providers must implement this interface.
 * Switching providers = change AI_TRANSCRIPTION_PROVIDER env var, zero code changes.
 */

export interface TranscriptionOptions {
    language?: string;
    prompt?: string; // Optional context hint for better accuracy
}

export interface TranscriptSegment {
    id: string;
    start: number; // seconds
    end: number;   // seconds
    text: string;
    speaker: string | null;
}

export interface TranscriptResult {
    segments: TranscriptSegment[];
    language: string;
    duration_seconds: number;
    raw_text: string;
}

export interface TranscriptionProvider {
    transcribe(
        audioUrl: string,
        options?: TranscriptionOptions
    ): Promise<TranscriptResult>;
}
