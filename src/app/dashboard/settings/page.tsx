import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { SettingsForm } from "@/components/dashboard/settings-form";
import type { Profile, UserQuota } from "@/lib/types/database";

export default async function SettingsPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const [profileResult, quotaResult] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("user_quotas").select("*").eq("user_id", user.id).single(),
    ]);

    const profile = profileResult.data as Profile | null;
    const quota = quotaResult.data as UserQuota | null;

    return (
        <div className="p-4 sm:p-6 max-w-2xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground text-sm mt-1">
                    Manage your profile and account preferences.
                </p>
            </div>

            <SettingsForm
                profile={profile}
                quota={quota}
                userEmail={user.email ?? ""}
            />
        </div>
    );
}
