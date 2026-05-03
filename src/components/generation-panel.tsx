"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Sparkles, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { platformsConfig, platformOrder } from "@/lib/config/platforms.config";
import type { BrandVoice } from "@/lib/types/database";

interface GenerationPanelProps {
    projectId: string;
    brandVoice?: BrandVoice;
    onGenerationComplete: () => void;
    onGenerationStart?: () => void;
}

type GenerationStatus = "idle" | "generating" | "done" | "error";

interface PlatformProgress {
    status: "pending" | "generating" | "done" | "error";
    error?: string;
}

const TONE_OPTIONS = [
    { value: "professional", label: "Professional" },
    { value: "casual", label: "Casual" },
    { value: "educational", label: "Educational" },
    { value: "conversational", label: "Conversational" },
    { value: "provocative", label: "Provocative" },
    { value: "storytelling", label: "Storytelling" },
];

export function GenerationPanel({
    projectId,
    brandVoice,
    onGenerationComplete,
    onGenerationStart,
}: GenerationPanelProps) {
    const [selectedPlatforms, setSelectedPlatforms] = React.useState<Set<string>>(
        new Set(["twitter", "linkedin", "instagram"])
    );
    const [tone, setTone] = React.useState(brandVoice?.tone ?? "professional");
    const [status, setStatus] = React.useState<GenerationStatus>("idle");
    const [platformProgress, setPlatformProgress] = React.useState<Record<string, PlatformProgress>>({});
    const [error, setError] = React.useState<string | null>(null);
    const [showAdvanced, setShowAdvanced] = React.useState(false);

    function togglePlatform(id: string) {
        setSelectedPlatforms((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    }

    function selectAll() {
        setSelectedPlatforms(new Set(platformOrder));
    }

    function selectNone() {
        setSelectedPlatforms(new Set());
    }

    async function handleGenerate() {
        if (selectedPlatforms.size === 0) return;

        setStatus("generating");
        setError(null);
        setPlatformProgress(
            Object.fromEntries(
                [...selectedPlatforms].map((id) => [id, { status: "pending" as const }])
            )
        );
        onGenerationStart?.();

        try {
            const response = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    projectId,
                    platformIds: [...selectedPlatforms],
                    tone,
                }),
            });

            if (!response.ok) {
                throw new Error("Generation request failed");
            }

            // Read SSE stream
            const reader = response.body?.getReader();
            const decoder = new TextDecoder();

            if (!reader) throw new Error("No response stream");

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const text = decoder.decode(value);
                const lines = text.split("\n").filter((l) => l.startsWith("data: "));

                for (const line of lines) {
                    try {
                        const data = JSON.parse(line.slice(6)) as {
                            type?: string;
                            platformId?: string;
                            status?: string;
                            content?: string;
                            error?: string;
                            success?: boolean;
                        };

                        if (data.type === "complete") {
                            setStatus(data.success ? "done" : "error");
                            if (!data.success) setError(data.error ?? "Generation failed");
                            if (data.success) onGenerationComplete();
                        } else if (data.type === "error") {
                            setStatus("error");
                            setError(data.error ?? "Generation failed");
                        } else if (data.platformId) {
                            setPlatformProgress((prev) => ({
                                ...prev,
                                [data.platformId!]: {
                                    status: (data.status as PlatformProgress["status"]) ?? "pending",
                                    error: data.error,
                                },
                            }));
                        }
                    } catch {
                        // Skip malformed SSE lines
                    }
                }
            }
        } catch (err) {
            const msg = err instanceof Error ? err.message : "Generation failed";
            setError(msg);
            setStatus("error");
        }
    }

    const isGenerating = status === "generating";
    const completedCount = Object.values(platformProgress).filter((p) => p.status === "done").length;
    const totalCount = selectedPlatforms.size;

    return (
        <div className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-5">
            {/* Header */}
            <div>
                <h2 className="text-base font-semibold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" />
                    Generate Content
                </h2>
                <p className="text-sm text-muted-foreground mt-0.5">
                    Select platforms and generate AI-optimized content from your transcript.
                </p>
            </div>

            {/* Platform selection */}
            <div>
                <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium">Platforms ({selectedPlatforms.size} selected)</p>
                    <div className="flex gap-2 text-xs">
                        <button onClick={selectAll} className="text-primary hover:underline">All</button>
                        <span className="text-muted-foreground">·</span>
                        <button onClick={selectNone} className="text-muted-foreground hover:text-foreground">None</button>
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                    {platformOrder.map((id) => {
                        const platform = platformsConfig[id];
                        const selected = selectedPlatforms.has(id);
                        const progress = platformProgress[id];

                        return (
                            <button
                                key={id}
                                onClick={() => !isGenerating && togglePlatform(id)}
                                disabled={isGenerating}
                                className={cn(
                                    "relative flex flex-col items-center gap-1 p-2.5 rounded-lg border text-xs font-medium transition-all",
                                    selected
                                        ? "border-primary bg-primary/10 text-primary"
                                        : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground",
                                    isGenerating && "cursor-not-allowed opacity-70"
                                )}
                            >
                                <span className="text-base leading-none">{platform.emoji}</span>
                                <span className="truncate w-full text-center">{platform.label}</span>

                                {/* Progress indicator */}
                                {progress && (
                                    <span className={cn(
                                        "absolute top-1 right-1 w-2 h-2 rounded-full",
                                        progress.status === "done" && "bg-green-500",
                                        progress.status === "generating" && "bg-yellow-500 animate-pulse",
                                        progress.status === "error" && "bg-destructive",
                                        progress.status === "pending" && "bg-muted-foreground",
                                    )} />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Advanced options */}
            <div>
                <button
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                    {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    Advanced options
                </button>

                {showAdvanced && (
                    <div className="mt-3 space-y-3">
                        <div>
                            <label className="text-xs font-medium text-muted-foreground block mb-1.5">
                                Tone
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {TONE_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => setTone(opt.value)}
                                        disabled={isGenerating}
                                        className={cn(
                                            "px-3 py-1 rounded-full text-xs font-medium border transition-colors",
                                            tone === opt.value
                                                ? "border-primary bg-primary/10 text-primary"
                                                : "border-border text-muted-foreground hover:border-primary/50"
                                        )}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Progress during generation */}
            {isGenerating && totalCount > 0 && (
                <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Generating...</span>
                        <span>{completedCount}/{totalCount} platforms</span>
                    </div>
                    <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Error */}
            {error && (
                <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
                    {error}
                </p>
            )}

            {/* Generate button */}
            <button
                onClick={handleGenerate}
                disabled={isGenerating || selectedPlatforms.size === 0}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
                {isGenerating ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Generating {completedCount}/{totalCount}...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-4 h-4" />
                        Generate for {selectedPlatforms.size} platform{selectedPlatforms.size !== 1 ? "s" : ""}
                    </>
                )}
            </button>
        </div>
    );
}
