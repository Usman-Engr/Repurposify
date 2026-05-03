"use client";

/**
 * Analytics Tracker
 *
 * Config-driven event tracking. Provider URL comes from app.config.ts.
 * Disabled in development by default (set ANALYTICS_ENABLE_IN_DEV=true to override).
 *
 * Usage:
 *   import { track } from "@/lib/analytics/tracker";
 *   track("upgrade_clicked", { plan: "pro", source: "dashboard" });
 */

import { analyticsConfig } from "@/lib/config/app.config";

export type AnalyticsEvent =
    | "signup"
    | "login"
    | "project_created"
    | "project_deleted"
    | "upload_started"
    | "upload_completed"
    | "transcription_started"
    | "transcription_completed"
    | "generation_started"
    | "generation_completed"
    | "export_clicked"
    | "copy_clicked"
    | "upgrade_clicked"
    | "billing_viewed"
    | "settings_updated"
    | "brand_voice_saved";

export type AnalyticsProperties = Record<string, string | number | boolean | null | undefined>;

function isEnabled(): boolean {
    if (typeof window === "undefined") return false;
    const isDev = process.env.NODE_ENV === "development";
    if (isDev && !analyticsConfig.enabledInDev) return false;
    if (analyticsConfig.provider === "none") return false;
    return true;
}

/**
 * Track an analytics event.
 * Fire-and-forget — never throws, never blocks UI.
 */
export function track(event: AnalyticsEvent, properties?: AnalyticsProperties): void {
    if (!isEnabled()) return;

    const payload = {
        event,
        properties: {
            ...properties,
            timestamp: new Date().toISOString(),
            url: typeof window !== "undefined" ? window.location.pathname : undefined,
        },
    };

    try {
        if (analyticsConfig.provider === "posthog" && (window as Window & { posthog?: { capture: (e: string, p: AnalyticsProperties) => void } }).posthog) {
            (window as Window & { posthog?: { capture: (e: string, p: AnalyticsProperties) => void } }).posthog?.capture(event, payload.properties);
            return;
        }

        if (analyticsConfig.provider === "custom" && analyticsConfig.endpointUrl) {
            // Fire-and-forget fetch — don't await
            fetch(analyticsConfig.endpointUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
                keepalive: true,
            }).catch(() => {
                // Silently ignore analytics failures — never break the app
            });
        }
    } catch {
        // Silently ignore — analytics must never crash the app
    }
}
