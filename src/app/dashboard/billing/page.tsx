import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import type { Profile } from "@/lib/types/database";

export default async function BillingPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("plan")
        .eq("id", user.id)
        .single();

    const typedProfile = profile as Pick<Profile, "plan"> | null;
    const currentPlan = typedProfile?.plan ?? "free";

    return (
        <div className="p-4 sm:p-6 max-w-3xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight">Billing</h1>
                <p className="text-muted-foreground text-sm mt-1">
                    Manage your subscription and plan.
                </p>
            </div>

            {/* Current plan */}
            <div className="rounded-xl border border-border bg-card p-5 mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-muted-foreground">Current plan</p>
                        <p className="text-lg font-bold capitalize mt-0.5">{currentPlan}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium capitalize">
                        {currentPlan}
                    </span>
                </div>
            </div>

            {/* Stripe integration notice */}
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
                <p className="text-sm font-medium mb-1">Stripe integration coming in Phase 5</p>
                <p className="text-xs">
                    Full checkout, webhooks, and subscription management will be wired up
                    then.
                </p>
            </div>

            {/* Preview pricing */}
            {currentPlan === "free" && (
                <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-5">
                    <h2 className="font-semibold mb-1">Upgrade to Pro — $29/month</h2>
                    <ul className="space-y-1.5 text-sm text-muted-foreground mb-4">
                        {[
                            "600 minutes / month",
                            "100 projects",
                            "Clean exports (no watermark)",
                            "Brand voice profiles",
                        ].map((f) => (
                            <li key={f} className="flex items-center gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                                {f}
                            </li>
                        ))}
                    </ul>
                    <Link
                        href="/pricing"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                    >
                        View all plans
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
            )}
        </div>
    );
}
