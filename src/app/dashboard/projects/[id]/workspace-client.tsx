"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, RefreshCw, Square } from "lucide-react";
import { UploadZone } from "@/components/upload-zone";
import { TranscriptEditor } from "@/components/transcript-editor";
import { AudioPlayer } from "@/components/audio-player";
import { useProjectStatus } from "@/hooks/use-project-status";
import { updateProject } from "@/lib/actions/projects";
import { aiConfig } from "@/lib/config/ai.config";
import type { Project, TranscriptData, TranscriptSegment } from "@/lib/types/database";

interface WorkspaceClientProps {
    project: Project;
    audioUrl: string | null;
}

// MIME type → valid Groq extension
const MIME_TO_EXT: Record<string, string> = {
    "audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/mp4": "mp4",
    "audio/wav": "wav", "audio/x-wav": "wav", "audio/ogg": "ogg",
    "audio/webm": "webm", "audio/flac": "flac", "audio/m4a": "m4a",
    "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mp4",
};

/**
 * Transcribe directly from the browser to Groq.
 * Bypasses our server entirely — no 524 timeout possible.
 */
async function transcribeClientSide(
    signedUrl: string,
    groqKey: string,
    projectId: string,
    model: string
): Promise<void> {
    // Fetch the audio file in the browser
    const audioRes = await fetch(signedUrl);
    if (!audioRes.ok) throw new Error("Failed to fetch audio file");

    const contentType = audioRes.headers.get("content-type") ?? "audio/mpeg";
    const mimeType = contentType.split(";")[0].trim();
    const ext = MIME_TO_EXT[mimeType] ?? "mp3";
    const audioBlob = await audioRes.blob();

    const formData = new FormData();
    formData.append("file", audioBlob, `audio.${ext}`);
    formData.append("model", model);
    formData.append("response_format", "verbose_json");
    formData.append("timestamp_granularities[]", "segment");

    const groqRes = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
        method: "POST",
        headers: { Authorization: `Bearer ${groqKey}` },
        body: formData,
    });

    if (!groqRes.ok) {
        const err = await groqRes.text();
        throw new Error(`Groq transcription failed: ${groqRes.status} ${err}`);
    }

    const data = await groqRes.json() as {
        text: string;
        segments?: Array<{ start: number; end: number; text: string }>;
        language?: string;
        duration?: number;
    };

    const segments: TranscriptSegment[] = (data.segments ?? []).map((seg, idx) => ({
        id: `seg_${idx}`,
        start: seg.start,
        end: seg.end,
        text: seg.text.trim(),
        speaker: null,
    }));

    if (segments.length === 0 && data.text) {
        segments.push({ id: "seg_0", start: 0, end: data.duration ?? 0, text: data.text.trim(), speaker: null });
    }

    // Save transcript to DB via server action
    await updateProject(projectId, {
        status: "editing",
        transcript: {
            segments,
            language: data.language ?? "en",
            duration_seconds: data.duration ?? 0,
        },
        source_duration_seconds: Math.round(data.duration ?? 0),
    });
}

export function ProjectWorkspaceClient({ project, audioUrl }: WorkspaceClientProps) {
    const router = useRouter();
    const [currentAudioTime, setCurrentAudioTime] = React.useState(0);
    const [isResetting, setIsResetting] = React.useState(false);
    const [clientTranscribing, setClientTranscribing] = React.useState(false);
    const [clientError, setClientError] = React.useState<string | null>(null);

    const { status, progress, estimatedTimeRemaining, errorMessage } =
        useProjectStatus(project.id, project.status);

    // Refresh when status reaches a terminal state that needs new server data
    const prevStatusRef = React.useRef(project.status);
    React.useEffect(() => {
        if (prevStatusRef.current !== status) {
            prevStatusRef.current = status;
            if (status === "editing" || status === "completed") {
                router.refresh();
            }
        }
    }, [status, router]);

    async function handleUploadComplete(storagePath: string) {
        setClientError(null);
        setClientTranscribing(true);

        try {
            // Get Groq key (server validates auth before returning it)
            const keyRes = await fetch("/api/groq-key");

            if (keyRes.ok) {
                const { key } = await keyRes.json() as { key: string };

                // Mark as transcribing in DB
                await updateProject(project.id, { status: "transcribing" });

                // Transcribe directly from browser → Groq (no server hop)
                await transcribeClientSide(storagePath.startsWith("http")
                    ? storagePath
                    : await getSignedUrl(storagePath),
                    key,
                    project.id,
                    aiConfig.transcription.model
                );

                router.refresh();
            } else {
                // No Groq key — fall back to server-side transcription
                await fetch("/api/transcribe", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ projectId: project.id, storagePath }),
                });
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Transcription failed";
            setClientError(msg);
            await updateProject(project.id, { status: "failed", error_message: msg }).catch(() => { });
        } finally {
            setClientTranscribing(false);
        }
    }

    async function getSignedUrl(storagePath: string): Promise<string> {
        const res = await fetch("/api/signed-url", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ storagePath }),
        });
        if (!res.ok) throw new Error("Failed to get signed URL");
        const { signedUrl } = await res.json() as { signedUrl: string };
        return signedUrl;
    }

    function handleTranscriptDone() {
        router.push(`/dashboard/projects/${project.id}`);
        router.refresh();
    }

    async function handleReset() {
        setIsResetting(true);
        setClientError(null);
        try {
            await updateProject(project.id, { status: "draft", error_message: null });
            router.refresh();
        } catch {
            setIsResetting(false);
        }
    }

    // Show client-side transcribing state
    const effectiveStatus = clientTranscribing ? "transcribing" : status;

    switch (effectiveStatus) {
        case "draft":
            return (
                <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
                    <h2 className="text-base font-semibold mb-1">Upload your file</h2>
                    <p className="text-sm text-muted-foreground mb-5">
                        Supports MP3, MP4, WAV, OGG, WebM, MOV, AVI · Max 500MB
                    </p>
                    {clientError && (
                        <div className="mb-4 flex items-start gap-2 text-sm text-destructive bg-destructive/10 px-3 py-2.5 rounded-lg">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{clientError}</span>
                        </div>
                    )}
                    <UploadZone projectId={project.id} onUploadComplete={handleUploadComplete} />
                </div>
            );

        case "uploading":
        case "transcribing":
            return (
                <ProcessingState
                    status={effectiveStatus}
                    baseProgress={progress}
                    estimatedTimeRemaining={estimatedTimeRemaining}
                    onStop={handleReset}
                    isStopping={isResetting}
                />
            );

        case "editing":
            if (!project.transcript) {
                return <LoadingState message="Loading transcript..." />;
            }
            return (
                <div className="space-y-4">
                    {audioUrl && <AudioPlayer src={audioUrl} onTimeUpdate={setCurrentAudioTime} />}
                    <div className="rounded-xl border border-border bg-card p-4 sm:p-5">
                        <TranscriptEditor
                            projectId={project.id}
                            transcript={project.transcript as TranscriptData}
                            currentTime={currentAudioTime}
                            onDone={handleTranscriptDone}
                        />
                    </div>
                </div>
            );

        case "generating":
            return (
                <ProcessingState
                    status="generating"
                    baseProgress={progress}
                    estimatedTimeRemaining={null}
                    onStop={handleReset}
                    isStopping={isResetting}
                />
            );

        case "completed":
            return (
                <div className="rounded-xl border border-green-500/30 bg-green-500/5 p-8 text-center">
                    <div className="w-12 h-12 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
                        <span className="text-2xl">✓</span>
                    </div>
                    <h2 className="text-lg font-semibold mb-2">Content Ready</h2>
                    <p className="text-sm text-muted-foreground">Results dashboard coming in Phase 4.</p>
                </div>
            );

        case "failed":
            return (
                <FailedState
                    errorMessage={errorMessage ?? project.error_message}
                    onRetry={handleReset}
                    isResetting={isResetting}
                />
            );

        default:
            return null;
    }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function LoadingState({ message }: { message: string }) {
    return (
        <div className="rounded-xl border border-border p-12 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">{message}</p>
        </div>
    );
}

const PROGRESS_RANGE: Record<string, { floor: number; ceiling: number }> = {
    uploading: { floor: 5, ceiling: 55 },
    transcribing: { floor: 60, ceiling: 88 },
    generating: { floor: 80, ceiling: 95 },
};

function ProcessingState({
    status,
    baseProgress,
    estimatedTimeRemaining,
    onStop,
    isStopping,
}: {
    status: string;
    baseProgress: number;
    estimatedTimeRemaining: number | null;
    onStop: () => void;
    isStopping: boolean;
}) {
    const labels: Record<string, { title: string; description: string }> = {
        uploading: { title: "Uploading your file...", description: "Storing your file securely." },
        transcribing: { title: "Transcribing audio...", description: "AI is converting your audio to text. This may take a few minutes." },
        generating: { title: "Generating content...", description: "AI is creating platform-optimized content for all selected platforms." },
    };

    const label = labels[status] ?? { title: "Processing...", description: "Please wait." };
    const range = PROGRESS_RANGE[status] ?? { floor: baseProgress, ceiling: baseProgress + 10 };

    const [displayProgress, setDisplayProgress] = React.useState(range.floor);
    const animRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

    React.useEffect(() => {
        setDisplayProgress(range.floor);
    }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

    React.useEffect(() => {
        if (animRef.current) clearInterval(animRef.current);
        animRef.current = setInterval(() => {
            setDisplayProgress((prev) => {
                if (prev >= range.ceiling) {
                    if (animRef.current) clearInterval(animRef.current);
                    return range.ceiling;
                }
                return Math.min(prev + 0.4, range.ceiling);
            });
        }, 600);
        return () => { if (animRef.current) clearInterval(animRef.current); };
    }, [status, range.ceiling]);

    const pct = Math.round(displayProgress);

    return (
        <div className="rounded-xl border border-border bg-card p-8 sm:p-12 text-center">
            <div className="w-14 h-14 rounded-full border-4 border-primary/20 border-t-primary animate-spin mx-auto mb-5" />
            <h2 className="text-lg font-semibold mb-2">{label.title}</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">{label.description}</p>

            <div className="w-full max-w-xs mx-auto mb-6">
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${pct}%` }}
                    />
                </div>
                <div className="flex justify-between text-xs text-muted-foreground mt-1.5">
                    <span>{pct}%</span>
                    {estimatedTimeRemaining && <span>~{estimatedTimeRemaining}s remaining</span>}
                </div>
            </div>

            <button
                onClick={onStop}
                disabled={isStopping}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-destructive hover:border-destructive/50 hover:bg-destructive/5 transition-colors disabled:opacity-50"
            >
                {isStopping ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Square className="w-3.5 h-3.5" />}
                {isStopping ? "Stopping..." : "Stop processing"}
            </button>

            <p className="text-xs text-muted-foreground mt-4">
                You can safely close this tab — we&apos;ll keep processing in the background.
            </p>
        </div>
    );
}

function FailedState({ errorMessage, onRetry, isResetting }: {
    errorMessage: string | null;
    onRetry: () => void;
    isResetting: boolean;
}) {
    return (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-4">
                <AlertCircle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
                <div>
                    <h2 className="font-semibold text-destructive mb-1">Processing failed</h2>
                    <p className="text-sm text-muted-foreground">
                        {errorMessage ?? "An unexpected error occurred. Please try again."}
                    </p>
                </div>
            </div>
            <button
                onClick={onRetry}
                disabled={isResetting}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-sm hover:bg-muted transition-colors disabled:opacity-50"
            >
                {isResetting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                {isResetting ? "Resetting..." : "Try again"}
            </button>
        </div>
    );
}
