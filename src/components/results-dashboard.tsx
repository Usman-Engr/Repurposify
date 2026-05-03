"use client";

import * as React from "react";
import { Copy, Check, Download, RefreshCw } from "lucide-react";
import { platformsConfig } from "@/lib/config/platforms.config";
import type { PlatformConfig } from "@/lib/config/platforms.config";
import { PlatformPreview } from "@/components/platform-preview";
import type { GeneratedContent } from "@/lib/types/database";

interface ResultsDashboardProps {
    generatedContent: GeneratedContent;
    onRegenerate?: () => void;
}

export function ResultsDashboard({
    generatedContent,
    onRegenerate,
}: ResultsDashboardProps) {
    const [selectedPlatformId, setSelectedPlatformId] = React.useState<string | null>(
        Object.keys(generatedContent)[0] ?? null
    );
    const [copiedAll, setCopiedAll] = React.useState(false);

    const platformIds = Object.keys(generatedContent);
    const selectedContent = selectedPlatformId ? generatedContent[selectedPlatformId] : null;
    const selectedPlatform = selectedPlatformId ? platformsConfig[selectedPlatformId] : null;

    async function handleCopyAll() {
        const allContent = platformIds
            .map((id) => {
                const platform = platformsConfig[id];
                const content = generatedContent[id];
                return `=== ${platform?.label ?? id} ===\n\n${content.content}`;
            })
            .join("\n\n\n");

        await navigator.clipboard.writeText(allContent);
        setCopiedAll(true);
        setTimeout(() => setCopiedAll(false), 2000);
    }

    function handleDownload() {
        const allContent = platformIds
            .map((id) => {
                const platform = platformsConfig[id];
                const content = generatedContent[id];
                return `=== ${platform?.label ?? id} ===\n\n${content.content}`;
            })
            .join("\n\n\n");

        const blob = new Blob([allContent], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "repurposify-content.txt";
        a.click();
        URL.revokeObjectURL(url);
    }

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-semibold">Generated Content</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        {platformIds.length} platform{platformIds.length !== 1 ? "s" : ""} ready
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {onRegenerate && (
                        <button
                            onClick={onRegenerate}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Regenerate
                        </button>
                    )}
                    <button
                        onClick={handleDownload}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                    >
                        <Download className="w-3.5 h-3.5" />
                        Download all
                    </button>
                    <button
                        onClick={handleCopyAll}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                        {copiedAll ? (
                            <Check className="w-3.5 h-3.5" />
                        ) : (
                            <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedAll ? "Copied!" : "Copy all"}
                    </button>
                </div>
            </div>

            {/* Split view: platform list + content detail */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Platform list */}
                <div className="lg:col-span-1 space-y-2">
                    {platformIds.map((id) => {
                        const platform = platformsConfig[id];
                        const content = generatedContent[id];
                        if (!platform || !content) return null;

                        return (
                            <PlatformPreview
                                key={id}
                                platform={platform}
                                content={content}
                                isSelected={selectedPlatformId === id}
                                onSelect={() => setSelectedPlatformId(id)}
                            />
                        );
                    })}
                </div>

                {/* Full content view */}
                {selectedContent && selectedPlatform && (
                    <div className="lg:col-span-2">
                        <FullContentView
                            platform={selectedPlatform}
                            content={selectedContent}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

// ─── Full content view ────────────────────────────────────────────────────────

interface FullContentViewProps {
    platform: PlatformConfig;
    content: GeneratedContent[string];
}

function FullContentView({ platform, content }: FullContentViewProps) {
    const [copied, setCopied] = React.useState(false);
    const [isEditing, setIsEditing] = React.useState(false);
    const [editedContent, setEditedContent] = React.useState(content.content);

    async function handleCopy() {
        await navigator.clipboard.writeText(editedContent);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    return (
        <div className="rounded-xl border border-border bg-card h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2">
                    <span className="text-base">{platform.emoji}</span>
                    <span className="font-medium text-sm">{platform.label}</span>
                    <span className="text-xs text-muted-foreground">
                        {editedContent.length} chars · {editedContent.split(/\s+/).length} words
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded border border-border hover:bg-muted"
                    >
                        {isEditing ? "Preview" : "Edit"}
                    </button>
                    <button
                        onClick={handleCopy}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90 transition-colors"
                    >
                        {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        {copied ? "Copied!" : "Copy"}
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-4 overflow-y-auto">
                {isEditing ? (
                    <textarea
                        value={editedContent}
                        onChange={(e) => setEditedContent(e.target.value)}
                        className="w-full h-full min-h-[300px] text-sm bg-transparent resize-none outline-none leading-relaxed"
                    />
                ) : (
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{editedContent}</p>
                )}
            </div>

            {/* Metadata */}
            <div className="px-4 py-2 border-t border-border flex items-center gap-3 text-xs text-muted-foreground">
                <span>Model: {content.metadata.modelUsed}</span>
                {content.metadata.validationFixes.length > 0 && (
                    <span className="text-yellow-500">
                        {content.metadata.validationFixes.length} auto-fix{content.metadata.validationFixes.length !== 1 ? "es" : ""}
                    </span>
                )}
            </div>
        </div>
    );
}
