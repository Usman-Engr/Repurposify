import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Sidebar } from "@/components/dashboard/sidebar";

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

    // Fetch profile — non-critical, use defaults if table doesn't exist
    let userPlan = "free";
    try {
        const { data: profile } = await supabase
            .from("profiles")
            .select("plan")
            .eq("id", user.id)
            .single();
        if (profile?.plan) {
            userPlan = profile.plan;
        }
    } catch {
        // profiles table might not exist yet — that's OK, use defaults
    }

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            <Sidebar
                userEmail={user.email ?? ""}
                userPlan={userPlan}
            />
            {/* pt-14 on mobile to clear the fixed top bar, no padding on md+ */}
            <main className="flex-1 overflow-y-auto pt-14 md:pt-0">
                {children}
            </main>
        </div>
    );
}
