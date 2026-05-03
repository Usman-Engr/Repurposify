"use client";

import * as React from "react";
import type { ProjectStatus } from "@/lib/types/database";

interface StatusPollResult {
    status: ProjectStatus;
    progress: number;
    estimatedTimeRemaining: number | null;
    errorMessage: string | null;
}

const TERMINAL_STATES: ProjectStatus[] = ["editing", "completed", "failed"];

// Adaptive polling: faster when uploading, slower during long transcription
function getPollInterval(status: ProjectStatus): number {
    switch (status) {
        case "uploading": return 2000;  // 2s — upload is fast
        case "transcribing": return 5000; // 5s — transcription takes time, no need to hammer DB
        case "generating": return 4000;  // 4s
        default: return 3000;
    }
}

/**
 * Polls /api/projects/[id]/status with adaptive intervals.
 * Stops automatically on terminal state (editing, completed, failed).
 */
export function useProjectStatus(
    projectId: string,
    initialStatus: ProjectStatus
) {
    const [status, setStatus] = React.useState<ProjectStatus>(initialStatus);
    const [progress, setProgress] = React.useState(0);
    const [estimatedTimeRemaining, setEstimatedTimeRemaining] = React.useState<number | null>(null);
    const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

    // Use refs to avoid stale closures in the interval
    const statusRef = React.useRef(status);
    const intervalRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
    const isMountedRef = React.useRef(true);

    React.useEffect(() => {
        statusRef.current = status;
    }, [status]);

    React.useEffect(() => {
        isMountedRef.current = true;
        return () => { isMountedRef.current = false; };
    }, []);

    React.useEffect(() => {
        if (TERMINAL_STATES.includes(initialStatus)) return;

        let cancelled = false;

        async function poll() {
            if (cancelled || !isMountedRef.current) return;

            try {
                const res = await fetch(`/api/projects/${projectId}/status`, {
                    cache: "no-store",
                });

                if (!res.ok || cancelled || !isMountedRef.current) return;

                const data = (await res.json()) as StatusPollResult;

                setStatus(data.status);
                setProgress(data.progress);
                setEstimatedTimeRemaining(data.estimatedTimeRemaining);
                setErrorMessage(data.errorMessage);
                statusRef.current = data.status;

                // Stop on terminal state
                if (TERMINAL_STATES.includes(data.status)) return;

                // Schedule next poll with adaptive interval
                const interval = getPollInterval(data.status);
                intervalRef.current = setTimeout(poll, interval);
            } catch {
                if (!cancelled && isMountedRef.current) {
                    // Retry after 5s on network error
                    intervalRef.current = setTimeout(poll, 5000);
                }
            }
        }

        // Start polling immediately
        poll();

        return () => {
            cancelled = true;
            if (intervalRef.current) {
                clearTimeout(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, [projectId, initialStatus]);

    return { status, progress, estimatedTimeRemaining, errorMessage };
}
