"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, RefreshCw, Square } from "lucide-react";
import { UploadZone } from "@/components/upload-zone";
import { TranscriptEditor } from "@/components/transcript-editor";
import { AudioPlayer } from "@/components/audio-player";
import { GenerationPanel } from "@/components/generation-panel";
import { ResultsDashboard } from "@/components/results-dashboard";
import { useProjectStatus } from "@/hooks/use-project-status";
import { updateProject } from "@/lib/actions/projects";
import { fileLimits } from "@/lib/config/app.config";
import type {
    Project,
    TranscriptData,
    GeneratedContent,
    BrandVoice,
} from "@/lib/types/database";

interface WorkspaceClientProps {
    project: Project;
    audioUrl: string | null;
    brandVoice?: BrandVoice;
}

export function ProjectWorkspaceClient({ project, audioUrl, brandVoice }: WorkspaceClientProps) {
    const router = useRouter();
    const [currentAudioTime, setCurrentAudioTime] = React.useState(0);
    const [isResetting, setIsResetting] = React.useState(false);
    const [transcriptionError, setTranscriptionError] = React.useState<string | null>(null);

    const { status, progress, estimatedTimeRemaining, errorMessage } =
        useProjectStatus(project.id, project.status);

    // Auto-refresh when status transitions to a data-bearing state
    const prevStatusRef = React.useRef(project.status);
    React.useEffect(() => {
        if (prevStatusRef.current !== status) {
            prevStatusRef.current = status;
            if (status === "editing" || status === "completed") {
                router.refresh();
            }
        }
    }, [status, router]);

    /**
     * CRIT-1 FIX: All transcription goes through server-side /api/transcribe.
     * No API keys are ever sent to the client.
     * The server downloads the file directly from Supabase (data-center speed)
     * and streams it to Groq — much faster than client→server→Groq.
     */
    async function handleUploadComplete(storagePath: string) {
        setTranscriptionError(null);

        try {
            const response = await fetch("/api/transcribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ projectId: project.id, storagePath }),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({ error: "Transcription request failed" }));
                throw new Error(data.error || "Transcription request failed");
            }

            // Transcription started — polling hook will track progress
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Failed to start transcription";
            setTranscriptionError(msg);
            await updateProject(project.id, {
                status: "failed",
                error_message: msg,
            }).catch(() => {});
        }
    }

    function handleTranscriptDone() {
        router.refresh();
    }

    async function handleReset() {
        setIsResetting(true);
        setTranscriptionError(null);
        try {
            await updateProject(project.id, { status: "draft", error_message: null });
            router.refresh();
        } catch {
            setIsResetting(false);
        }
    }

    function handleGenerationComplete() {
        router.refresh();
    }

    const effectiveStatus = status;

    // Accepted formats string from config — not hardcoded
    const acceptedFormats = fileLimits.acceptedExtensions
        .map((ext) => ext.replace(".", "").toUpperCase())
        .join(", ");
    const maxSize = `${fileLimits.freeMaxMB}MB`;

    switch (effectiveStatus) {
        case "draft":
            return (
                <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
                    <h2 className="text-base font-semibold mb-1">Upload your file</h2>
                    <p className="text-sm text-muted-foreground mb-5">
                        Supports {acceptedFormats} · Max {maxSize}
                    </p>
                    {transcriptionError && (
                        <div className="mb-4 flex items-start gap-2 text-sm text-destructive bg-destructive/10 px-3 py-2.5 rounded-lg">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{transcriptionError}</span>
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
                    <GenerationPanel
                        projectId={project.id}
                        brandVoice={brandVoice}
                        onGenerationComplete={handleGenerationComplete}
                    />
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
            if (!project.generated_content) {
                return <LoadingState message="Loading results..." />;
            }
            return (
                <div className="space-y-4">
                    <ResultsDashboard
                        generatedContent={project.generated_content as GeneratedContent}
                        onRegenerate={() =>
                            updateProject(project.id, { status: "editing" }).then(() => router.refresh())
                        }
                    />
                    {/* HIGH-4 FIX: Allow generating for MORE platforms without losing existing content */}
                    <GenerationPanel
                        projectId={project.id}
                        brandVoice={brandVoice}
                        onGenerationComplete={handleGenerationComplete}
                    />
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
        transcribing: {
            title: "Transcribing audio...",
            description: "AI is converting your audio to text. This runs on our servers — you can navigate away safely.",
        },
        generating: {
            title: "Generating content...",
            description: "AI is creating platform-optimized content for all selected platforms.",
        },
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

            {/* MED-5 FIX: Accurate message — server-side transcription IS safe to leave */}
            <p className="text-xs text-muted-foreground mt-4">
                Transcription runs on our servers — you can safely navigate away. Come back anytime to check progress.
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
