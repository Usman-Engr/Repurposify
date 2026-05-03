import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/dashboard/sidebar";
import type { Profile } from "@/lib/types/database";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("plan, full_name")
        .eq("id", user.id)
        .single();

    const typedProfile = profile as Pick<Profile, "plan" | "full_name"> | null;

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <Sidebar
                userEmail={user.email ?? ""}
                userPlan={typedProfile?.plan ?? "free"}
            />
            {/* pt-14 on mobile to clear the fixed top bar, no padding on md+ */}
            <main className="flex-1 overflow-y-auto pt-14 md:pt-0">
                {children}
            </main>
        </div>
    );
}
