"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { fileLimits } from "@/lib/config/app.config";

// ─── Quota Check ──────────────────────────────────────────────────────────────

export interface QuotaCheckResult {
    allowed: boolean;
    reason?: string;
    minutesUsed?: number;
    minutesTotal?: number;
    upgradeRequired?: boolean;
}

export async function checkUploadQuota(
    fileSizeBytes: number,
    plan: string
): Promise<QuotaCheckResult> {
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            redirect("/login");
        }

        // Check file size limit
        const maxMB = plan === "free"
            ? fileLimits.freeMaxMB
            : fileLimits.paidMaxMB;
        const fileSizeMB = fileSizeBytes / (1024 * 1024);

        if (fileSizeMB > maxMB) {
            return {
                allowed: false,
                reason: `File too large. ${plan === "free" ? "Free" : "Your"} plan supports up to ${maxMB}MB. Your file is ${fileSizeMB.toFixed(0)}MB.`,
                upgradeRequired: plan === "free",
            };
        }

        // Check minutes quota
        const { data: quota } = await supabase
            .from("user_quotas")
            .select("minutes_used, minutes_total")
            .eq("user_id", user.id)
            .single();

        if (quota && quota.minutes_used >= quota.minutes_total) {
            return {
                allowed: false,
                reason: `You've used all ${quota.minutes_total} transcription minutes this month.`,
                minutesUsed: quota.minutes_used,
                minutesTotal: quota.minutes_total,
                upgradeRequired: true,
            };
        }

        return {
            allowed: true,
            minutesUsed: quota?.minutes_used ?? 0,
            minutesTotal: quota?.minutes_total ?? 30,
        };
    } catch {
        return { allowed: false, reason: "Failed to check quota. Please try again." };
    }
}

// ─── Get Signed Upload URL ────────────────────────────────────────────────────

export interface SignedUploadUrlResult {
    signedUrl?: string;
    storagePath?: string;
    error?: string;
}

export async function getSignedUploadUrl(
    projectId: string,
    fileName: string,
    contentType: string
): Promise<SignedUploadUrlResult> {
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            redirect("/login");
        }

        // Sanitize filename
        const sanitized = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath = `${user.id}/${projectId}/${Date.now()}_${sanitized}`;

        const { data, error } = await supabase.storage
            .from("repurposify-uploads")
            .createSignedUploadUrl(storagePath);

        if (error) {
            return { error: error.message };
        }

        return {
            signedUrl: data.signedUrl,
            storagePath,
        };
    } catch {
        return { error: "Failed to generate upload URL." };
    }
}

// ─── Get Signed Download URL ──────────────────────────────────────────────────

export async function getSignedDownloadUrl(
    storagePath: string
): Promise<{ url?: string; error?: string }> {
    try {
        const supabase = await createClient();

        const { data, error } = await supabase.storage
            .from("repurposify-uploads")
            .createSignedUrl(storagePath, 3600); // 1 hour expiry

        if (error) {
            return { error: error.message };
        }

        return { url: data.signedUrl };
    } catch {
        return { error: "Failed to generate download URL." };
    }
}
