"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import {
    MoreHorizontal,
    Trash2,
    FileAudio,
    Clock,
    CheckCircle2,
    AlertCircle,
    Loader2,
    PenLine,
    Sparkles,
    FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import * as React from "react";
import type { Project, ProjectStatus } from "@/lib/types/database";
import { deleteProject } from "@/lib/actions/projects";

// ─── Status config ────────────────────────────────────────────────────────────

const statusConfig: Record<
    ProjectStatus,
    { label: string; color: string; icon: React.ElementType }
> = {
    draft: { label: "Draft", color: "text-muted-foreground bg-muted", icon: FileText },
    uploading: { label: "Uploading", color: "text-blue-500 bg-blue-500/10", icon: Loader2 },
    transcribing: { label: "Transcribing", color: "text-yellow-500 bg-yellow-500/10", icon: Loader2 },
    editing: { label: "Editing", color: "text-purple-500 bg-purple-500/10", icon: PenLine },
    generating: { label: "Generating", color: "text-orange-500 bg-orange-500/10", icon: Sparkles },
    completed: { label: "Completed", color: "text-green-500 bg-green-500/10", icon: CheckCircle2 },
    failed: { label: "Failed", color: "text-destructive bg-destructive/10", icon: AlertCircle },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function formatDuration(seconds: number | null): string {
    if (!seconds) return "";
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
}

// ─── Component ────────────────────────────────────────────────────────────────

interface ProjectCardProps {
    project: Project;
    onDeleted?: (id: string) => void;
}

export function ProjectCard({ project, onDeleted }: ProjectCardProps) {
    const [isDeleting, setIsDeleting] = React.useState(false);
    const [menuOpen, setMenuOpen] = React.useState(false);
    const menuRef = React.useRef<HTMLDivElement>(null);

    const status = statusConfig[project.status];
    const StatusIcon = status.icon;
    const isSpinning = project.status === "uploading" || project.status === "transcribing" || project.status === "generating";

    // Close menu on outside click
    React.useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    async function handleDelete(e: React.MouseEvent) {
        e.preventDefault();
        e.stopPropagation();
        if (!confirm(`Delete "${project.title}"? This cannot be undone.`)) return;

        setIsDeleting(true);
        setMenuOpen(false);
        try {
            const result = await deleteProject(project.id);
            if (!result.error) {
                onDeleted?.(project.id);
            }
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <Card
            className={cn(
                "group relative transition-all duration-200 hover:ring-primary/30 hover:shadow-md hover:shadow-primary/5",
                isDeleting && "opacity-50 pointer-events-none"
            )}
        >
            <Link href={`/dashboard/projects/${project.id}`} className="block">
                <CardContent className="p-4">
                    {/* Header row */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2 min-w-0">
                            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                <FileAudio className="w-4 h-4 text-primary" />
                            </div>
                            <h3 className="font-medium text-sm truncate">{project.title}</h3>
                        </div>

                        {/* Menu button */}
                        <div ref={menuRef} className="relative flex-shrink-0">
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setMenuOpen(!menuOpen);
                                }}
                                className="opacity-0 group-hover:opacity-100 p-1 rounded-md hover:bg-muted transition-all"
                                aria-label="Project options"
                            >
                                <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                            </button>

                            {menuOpen && (
                                <div className="absolute right-0 top-7 z-20 w-36 rounded-lg border border-border bg-card shadow-lg py-1">
                                    <button
                                        onClick={handleDelete}
                                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                        Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Status badge */}
                    <div className="flex items-center gap-1.5 mb-3">
                        <span
                            className={cn(
                                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                                status.color
                            )}
                        >
                            <StatusIcon className={cn("w-3 h-3", isSpinning && "animate-spin")} />
                            {status.label}
                        </span>
                    </div>

                    {/* Meta */}
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(project.updated_at)}
                        </span>
                        {project.source_duration_seconds && (
                            <span>{formatDuration(project.source_duration_seconds)}</span>
                        )}
                        {project.source_file_name && (
                            <span className="truncate max-w-[100px]">
                                {project.source_file_name}
                            </span>
                        )}
                    </div>
                </CardContent>
            </Link>
        </Card>
    );
}

// ─── Skeleton ─────────────────────────────────────────────────────────────────

export function ProjectCardSkeleton() {
    return (
        <Card>
            <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-muted animate-pulse" />
                    <div className="h-4 bg-muted rounded animate-pulse flex-1" />
                </div>
                <div className="h-5 w-20 bg-muted rounded-full animate-pulse mb-3" />
                <div className="h-3 w-32 bg-muted rounded animate-pulse" />
            </CardContent>
        </Card>
    );
}

// ─── New Project Button ───────────────────────────────────────────────────────

interface NewProjectButtonProps {
    onClick: () => void;
    isLoading?: boolean;
}

export function NewProjectButton({ onClick, isLoading }: NewProjectButtonProps) {
    return (
        <button
            onClick={onClick}
            disabled={isLoading}
            className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-all duration-200 text-muted-foreground hover:text-primary group min-h-[120px]"
        >
            {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
                <div className="w-10 h-10 rounded-full border-2 border-dashed border-current flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-xl leading-none">+</span>
                </div>
            )}
            <span className="text-sm font-medium">
                {isLoading ? "Creating..." : "New Project"}
            </span>
        </button>
    );
}
