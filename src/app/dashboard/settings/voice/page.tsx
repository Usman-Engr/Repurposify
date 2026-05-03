import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { BrandVoiceForm } from "@/components/dashboard/brand-voice-form";
import type { Profile } from "@/lib/types/database";

export default async function BrandVoicePage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("preferences")
        .eq("id", user.id)
        .single();

    const typedProfile = profile as Pick<Profile, "preferences"> | null;

    return (
        <div className="p-4 sm:p-6 max-w-2xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight">Brand Voice</h1>
                <p className="text-muted-foreground text-sm mt-1">
                    Teach the AI your writing style. The more you add, the more it sounds like you.
                </p>
            </div>

            <BrandVoiceForm brandVoice={typedProfile?.preferences?.brandVoice} />
        </div>
    );
}
