"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { CheckCircle2, Loader2, User, Clock } from "lucide-react";
import { updateProject } from "@/lib/actions/projects";
import type { TranscriptData, TranscriptSegment } from "@/lib/types/database";

interface TranscriptEditorProps {
    projectId: string;
    transcript: TranscriptData;
    currentTime?: number; // seconds — synced from audio player
    onDone?: () => void;
}

function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
}

export function TranscriptEditor({
    projectId,
    transcript,
    currentTime = 0,
    onDone,
}: TranscriptEditorProps) {
    const [segments, setSegments] = React.useState<TranscriptSegment[]>(
        transcript.segments
    );
    const [isSaving, setIsSaving] = React.useState(false);
    const [saveStatus, setSaveStatus] = React.useState<"idle" | "saving" | "saved">("idle");
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const saveTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const activeSegmentRef = React.useRef<HTMLDivElement>(null);

    // Auto-scroll to active segment
    React.useEffect(() => {
        activeSegmentRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
        });
    }, [currentTime]);

    // Debounced auto-save
    function scheduleAutoSave(updatedSegments: TranscriptSegment[]) {
        if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
        setSaveStatus("saving");

        saveTimerRef.current = setTimeout(async () => {
            setIsSaving(true);
            try {
                await updateProject(projectId, {
                    transcript: {
                        ...transcript,
                        segments: updatedSegments,
                    },
                });
                setSaveStatus("saved");
                setTimeout(() => setSaveStatus("idle"), 2000);
            } catch {
                setSaveStatus("idle");
            } finally {
                setIsSaving(false);
            }
        }, 1500);
    }

    function handleTextChange(segmentId: string, newText: string) {
        const updated = segments.map((seg) =>
            seg.id === segmentId ? { ...seg, text: newText } : seg
        );
        setSegments(updated);
        scheduleAutoSave(updated);
    }

    function handleSpeakerChange(segmentId: string, newSpeaker: string) {
        const updated = segments.map((seg) =>
            seg.id === segmentId ? { ...seg, speaker: newSpeaker || null } : seg
        );
        setSegments(updated);
        scheduleAutoSave(updated);
    }

    async function handleDone() {
        setIsSubmitting(true);
        try {
            // Save final state
            await updateProject(projectId, {
                transcript: { ...transcript, segments },
                status: "generating",
            });
            onDone?.();
        } catch {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                    <h2 className="text-base font-semibold">Review Transcript</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        Fix names, jargon, and speaker labels. Changes save automatically.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {/* Save status */}
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                        {saveStatus === "saving" && (
                            <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                Saving...
                            </>
                        )}
                        {saveStatus === "saved" && (
                            <>
                                <CheckCircle2 className="w-3 h-3 text-green-500" />
                                Saved
                            </>
                        )}
                    </span>

                    <button
                        onClick={handleDone}
                        disabled={isSubmitting || isSaving}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 shrink-0"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                Processing...
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Done Editing
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4 pb-4 border-b border-border">
                <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatTime(transcript.duration_seconds)}
                </span>
                <span>{segments.length} segments</span>
                <span className="uppercase tracking-wider">{transcript.language}</span>
            </div>

            {/* Segments */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {segments.map((segment) => {
                    const isActive =
                        currentTime >= segment.start && currentTime < segment.end;

                    return (
                        <div
                            key={segment.id}
                            ref={isActive ? activeSegmentRef : null}
                            className={cn(
                                "rounded-xl border p-3 sm:p-4 transition-all duration-200",
                                isActive
                                    ? "border-primary/40 bg-primary/5"
                                    : "border-border bg-card hover:border-border/80"
                            )}
                        >
                            {/* Segment header */}
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                                {/* Timestamp */}
                                <span className="text-xs text-muted-foreground font-mono shrink-0">
                                    {formatTime(segment.start)} → {formatTime(segment.end)}
                                </span>

                                {/* Speaker input */}
                                <div className="flex items-center gap-1.5 sm:ml-auto">
                                    <User className="w-3 h-3 text-muted-foreground shrink-0" />
                                    <input
                                        type="text"
                                        value={segment.speaker ?? ""}
                                        onChange={(e) =>
                                            handleSpeakerChange(segment.id, e.target.value)
                                        }
                                        placeholder="Speaker label"
                                        className="text-xs bg-transparent border-b border-dashed border-border focus:border-primary outline-none w-28 sm:w-32 text-muted-foreground focus:text-foreground transition-colors"
                                    />
                                </div>
                            </div>

                            {/* Text area */}
                            <textarea
                                value={segment.text}
                                onChange={(e) => handleTextChange(segment.id, e.target.value)}
                                rows={Math.max(2, Math.ceil(segment.text.length / 80))}
                                className="w-full text-sm bg-transparent resize-none outline-none leading-relaxed text-foreground placeholder:text-muted-foreground"
                                placeholder="Transcript text..."
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
