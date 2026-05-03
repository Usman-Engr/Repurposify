import { Clock, FolderOpen, TrendingUp, Zap } from "lucide-react";
import type { UserQuota } from "@/lib/types/database";

interface StatsBarProps {
    quota: UserQuota;
    completedProjectsCount: number;
}

/**
 * Calculates estimated hours saved.
 * Assumption: each completed project saves ~3 hours of manual content creation.
 * This is configurable — the multiplier can be moved to app.config.ts later.
 */
function calcHoursSaved(completedProjects: number): number {
    const HOURS_PER_PROJECT = 3;
    return completedProjects * HOURS_PER_PROJECT;
}

function ProgressBar({ used, total }: { used: number; total: number }) {
    const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0;
    const isWarning = pct >= 80;
    const isDanger = pct >= 95;

    return (
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mt-1.5">
            <div
                className={`h-full rounded-full transition-all duration-500 ${isDanger
                    ? "bg-destructive"
                    : isWarning
                        ? "bg-yellow-500"
                        : "bg-primary"
                    }`}
                style={{ width: `${pct}%` }}
            />
        </div>
    );
}

export function StatsBar({ quota, completedProjectsCount }: StatsBarProps) {
    const hoursSaved = calcHoursSaved(completedProjectsCount);

    const stats = [
        {
            icon: Clock,
            label: "Transcription Minutes",
            value: `${quota.minutes_used} / ${quota.minutes_total} min`,
            sub: <ProgressBar used={quota.minutes_used} total={quota.minutes_total} />,
        },
        {
            icon: FolderOpen,
            label: "Projects",
            value: `${quota.projects_used} / ${quota.projects_total}`,
            sub: <ProgressBar used={quota.projects_used} total={quota.projects_total} />,
        },
        {
            icon: TrendingUp,
            label: "Completed",
            value: `${completedProjectsCount} project${completedProjectsCount !== 1 ? "s" : ""}`,
            sub: <p className="text-xs text-muted-foreground mt-1">All time</p>,
        },
        {
            icon: Zap,
            label: "Time Saved",
            value: `~${hoursSaved} hour${hoursSaved !== 1 ? "s" : ""}`,
            sub: (
                <p className="text-xs text-green-500 mt-1 font-medium">
                    This month 🎉
                </p>
            ),
        },
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                    <div
                        key={stat.label}
                        className="rounded-xl border border-border bg-card px-4 py-3"
                    >
                        <div className="flex items-center gap-2 mb-1">
                            <Icon className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                            <p className="text-xs text-muted-foreground truncate">{stat.label}</p>
                        </div>
                        <p className="text-sm font-semibold">{stat.value}</p>
                        {stat.sub}
                    </div>
                );
            })}
        </div>
    );
}
