"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
    LayoutDashboard,
    FolderOpen,
    Settings,
    CreditCard,
    Zap,
    ChevronLeft,
    ChevronRight,
    Menu,
    X,
} from "lucide-react";
import * as React from "react";

interface NavItem {
    label: string;
    href: string;
    icon: React.ElementType;
}

const navItems: NavItem[] = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Projects", href: "/dashboard/projects", icon: FolderOpen },
    { label: "Settings", href: "/dashboard/settings", icon: Settings },
    { label: "Brand Voice", href: "/dashboard/settings/voice", icon: Zap },
    { label: "Billing", href: "/dashboard/billing", icon: CreditCard },
];

interface SidebarProps {
    userEmail: string;
    userPlan: string;
}

export function Sidebar({ userEmail, userPlan }: SidebarProps) {
    const pathname = usePathname();
    const [collapsed, setCollapsed] = React.useState(false);
    const [mobileOpen, setMobileOpen] = React.useState(false);

    // Close mobile menu on route change
    React.useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    const NavContent = () => (
        <>
            {/* Logo */}
            <div className="flex items-center gap-2 px-4 py-5 border-b border-border">
                <div className="shrink-0 w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                    <Zap className="w-4 h-4 text-primary-foreground" />
                </div>
                {(!collapsed || mobileOpen) && (
                    <span className="font-bold text-base tracking-tight truncate">
                        Repurposify
                    </span>
                )}
            </div>

            {/* Nav */}
            <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                        item.href === "/dashboard"
                            ? pathname === "/dashboard"
                            : pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                                isActive
                                    ? "bg-primary/10 text-primary"
                                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                        >
                            <Icon className="w-4 h-4 shrink-0" />
                            {(!collapsed || mobileOpen) && (
                                <span className="truncate">{item.label}</span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* User info */}
            {(!collapsed || mobileOpen) && (
                <div className="px-4 py-4 border-t border-border">
                    <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
                    <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                        {userPlan}
                    </span>
                </div>
            )}
        </>
    );

    return (
        <>
            {/* ── Mobile top bar ─────────────────────────────────────────────── */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-40 h-14 flex items-center justify-between px-4 border-b border-border bg-card">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                        <Zap className="w-3.5 h-3.5 text-primary-foreground" />
                    </div>
                    <span className="font-bold text-sm tracking-tight">Repurposify</span>
                </div>
                <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                    aria-label="Toggle menu"
                >
                    {mobileOpen ? (
                        <X className="w-5 h-5" />
                    ) : (
                        <Menu className="w-5 h-5" />
                    )}
                </button>
            </div>

            {/* ── Mobile drawer overlay ───────────────────────────────────────── */}
            {mobileOpen && (
                <div
                    className="md:hidden fixed inset-0 z-30 bg-black/50"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* ── Mobile drawer ───────────────────────────────────────────────── */}
            <div
                className={cn(
                    "md:hidden fixed top-14 left-0 bottom-0 z-40 w-64 flex flex-col bg-card border-r border-border transition-transform duration-300",
                    mobileOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <NavContent />
            </div>

            {/* ── Desktop sidebar ─────────────────────────────────────────────── */}
            <aside
                className={cn(
                    "hidden md:flex relative flex-col h-full border-r border-border bg-card transition-all duration-300",
                    collapsed ? "w-16" : "w-60"
                )}
            >
                <NavContent />

                {/* Collapse toggle */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors z-10"
                    aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    {collapsed ? (
                        <ChevronRight className="w-3 h-3" />
                    ) : (
                        <ChevronLeft className="w-3 h-3" />
                    )}
                </button>
            </aside>
        </>
    );
}
