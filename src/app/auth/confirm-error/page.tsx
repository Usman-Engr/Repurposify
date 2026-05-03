"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Loader2, Mail, ArrowLeft } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function ConfirmErrorPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
        }>
            <ConfirmErrorContent />
        </Suspense>
    );
}

function ConfirmErrorContent() {
    const searchParams = useSearchParams();
    const errorMessage = searchParams.get("error") ?? "Email link is invalid or has expired.";

    const [email, setEmail] = React.useState("");
    const [isLoading, setIsLoading] = React.useState(false);
    const [sent, setSent] = React.useState(false);
    const [resendError, setResendError] = React.useState<string | null>(null);

    async function handleResend(e: React.FormEvent) {
        e.preventDefault();
        if (!email || !email.includes("@")) {
            setResendError("Please enter a valid email address.");
            return;
        }

        setIsLoading(true);
        setResendError(null);

        try {
            const supabase = createClient();
            const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;

            const { error } = await supabase.auth.resend({
                type: "signup",
                email,
                options: {
                    emailRedirectTo: `${siteUrl}/auth/confirm`,
                },
            });

            if (error) {
                setResendError(error.message);
            } else {
                setSent(true);
            }
        } catch {
            setResendError("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="flex-1 flex flex-col w-full px-4 sm:px-8 sm:max-w-md justify-center items-center min-h-screen mx-auto py-8">
            <div className="mb-8 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h1 className="text-3xl font-bold tracking-tight">Repurposify</h1>
                <p className="text-muted-foreground mt-2">Email verification</p>
            </div>

            <Card className="w-full border shadow-lg shadow-primary/5 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <CardHeader className="space-y-1">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-destructive" />
                        <CardTitle className="text-xl font-bold">Link Expired</CardTitle>
                    </div>
                    <CardDescription>
                        {errorMessage}
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    {sent ? (
                        <div className="flex flex-col items-center gap-4 py-4">
                            <div className="p-4 rounded-full bg-primary/10">
                                <Mail className="w-8 h-8 text-primary" />
                            </div>
                            <p className="text-sm text-muted-foreground text-center max-w-[280px]">
                                A new confirmation email has been sent to <strong>{email}</strong>.
                                Check your inbox and click the link within 1 hour.
                            </p>
                            <p className="text-xs text-muted-foreground text-center">
                                Make sure to open the link on the same device running the app.
                            </p>
                            <Link href="/login" className="w-full">
                                <Button variant="outline" className="w-full mt-2">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back to Sign In
                                </Button>
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleResend} className="flex flex-col gap-4">
                            <p className="text-sm text-muted-foreground">
                                Enter your email to receive a fresh confirmation link.
                            </p>

                            <div className="grid gap-2">
                                <Label htmlFor="resend-email">Email address</Label>
                                <Input
                                    id="resend-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={isLoading}
                                    required
                                />
                            </div>

                            {resendError && (
                                <p className="text-sm font-medium text-destructive bg-destructive/10 py-2 px-3 rounded-md">
                                    {resendError}
                                </p>
                            )}

                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    "Resend Confirmation Email"
                                )}
                            </Button>

                            <Link href="/login">
                                <Button variant="ghost" className="w-full" type="button">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back to Sign In
                                </Button>
                            </Link>
                        </form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
