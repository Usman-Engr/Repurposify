"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Copy, Check, AlertTriangle } from "lucide-react";
import type { PlatformConfig } from "@/lib/config/platforms.config";
import type { PlatformContent } from "@/lib/types/database";

interface PlatformPreviewProps {
    platform: PlatformConfig;
    content: PlatformContent;
    isSelected?: boolean;
    onSelect?: () => void;
}

export function PlatformPreview({
    platform,
    content,
    isSelected,
    onSelect,
}: PlatformPreviewProps) {
    const [copied, setCopied] = React.useState(false);

    async function handleCopy() {
        await navigator.clipboard.writeText(content.content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    const hasValidationIssues = content.metadata.validationFixes.length > 0;

    return (
        <div
            className={cn(
                "rounded-xl border transition-all duration-200 cursor-pointer",
                isSelected
                    ? "border-primary ring-1 ring-primary/30"
                    : "border-border hover:border-primary/40"
            )}
            onClick={onSelect}
        >
            {/* Platform header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2">
                    <span className="text-base leading-none">{platform.emoji}</span>
                    <span className="text-sm font-medium">{platform.label}</span>
                    {hasValidationIssues && (
                        <span title={content.metadata.validationFixes.join("; ")}>
                            <AlertTriangle className="w-3.5 h-3.5 text-yellow-500" />
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                        {content.metadata.wordCount}w
                    </span>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleCopy();
                        }}
                        className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                        aria-label="Copy content"
                    >
                        {copied ? (
                            <Check className="w-3.5 h-3.5 text-green-500" />
                        ) : (
                            <Copy className="w-3.5 h-3.5" />
                        )}
                    </button>
                </div>
            </div>

            {/* Content preview */}
            <div className="p-4">
                <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed line-clamp-6">
                    {content.content}
                </p>
            </div>

            {/* Validation fixes */}
            {hasValidationIssues && (
                <div className="px-4 pb-3">
                    <p className="text-xs text-yellow-600 dark:text-yellow-400">
                        Auto-fixed: {content.metadata.validationFixes.join("; ")}
                    </p>
                </div>
            )}
        </div>
    );
}
