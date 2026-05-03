"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, CheckCircle2 } from "lucide-react";
import { updateProfile } from "@/lib/actions/projects";
import type { Profile, UserQuota } from "@/lib/types/database";

interface SettingsFormProps {
    profile: Profile | null;
    quota: UserQuota | null;
    userEmail: string;
}

export function SettingsForm({ profile, quota, userEmail }: SettingsFormProps) {
    const [fullName, setFullName] = React.useState(profile?.full_name ?? "");
    const [isSaving, setIsSaving] = React.useState(false);
    const [saved, setSaved] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setIsSaving(true);
        setError(null);
        setSaved(false);

        try {
            const result = await updateProfile({ full_name: fullName.trim() || undefined });
            if (result.error) {
                setError(result.error);
            } else {
                setSaved(true);
                setTimeout(() => setSaved(false), 3000);
            }
        } catch {
            setError("Failed to save. Please try again.");
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <div className="space-y-6">
            {/* Profile */}
            <Card>
                <CardHeader>
                    <CardTitle>Profile</CardTitle>
                    <CardDescription>Update your display name.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={userEmail}
                                disabled
                                className="bg-muted"
                            />
                            <p className="text-xs text-muted-foreground">
                                Email cannot be changed here.
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="full-name">Full Name</Label>
                            <Input
                                id="full-name"
                                type="text"
                                placeholder="Your name"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                disabled={isSaving}
                            />
                        </div>

                        {error && (
                            <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
                                {error}
                            </p>
                        )}

                        <Button type="submit" disabled={isSaving} size="sm">
                            {isSaving ? (
                                <>
                                    <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                                    Saving...
                                </>
                            ) : saved ? (
                                <>
                                    <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-green-500" />
                                    Saved!
                                </>
                            ) : (
                                "Save Changes"
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Plan */}
            <Card>
                <CardHeader>
                    <CardTitle>Plan & Usage</CardTitle>
                    <CardDescription>Your current plan and quota usage.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between py-2 border-b border-border">
                        <span className="text-sm text-muted-foreground">Current Plan</span>
                        <span className="text-sm font-semibold capitalize px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                            {profile?.plan ?? "free"}
                        </span>
                    </div>

                    {quota && (
                        <>
                            <div className="flex items-center justify-between py-2 border-b border-border">
                                <span className="text-sm text-muted-foreground">
                                    Transcription Minutes
                                </span>
                                <span className="text-sm font-medium">
                                    {quota.minutes_used} / {quota.minutes_total} min
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-2 border-b border-border">
                                <span className="text-sm text-muted-foreground">Projects</span>
                                <span className="text-sm font-medium">
                                    {quota.projects_used} / {quota.projects_total}
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-2">
                                <span className="text-sm text-muted-foreground">
                                    Quota Resets
                                </span>
                                <span className="text-sm font-medium">
                                    {new Date(quota.reset_at).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                    })}
                                </span>
                            </div>
                        </>
                    )}

                    {profile?.plan === "free" && (
                        <div className="mt-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
                            <p className="text-sm font-medium mb-1">Upgrade to Pro</p>
                            <p className="text-xs text-muted-foreground mb-3">
                                Get 600 minutes/month, 100 projects, and clean exports without
                                watermarks.
                            </p>
                            <a
                                href="/dashboard/billing"
                                className="inline-flex items-center justify-center w-full h-8 gap-1.5 px-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                            >
                                View Plans
                            </a>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
