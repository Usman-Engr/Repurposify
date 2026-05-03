import Link from "next/link";
import { Zap } from "lucide-react";

export default function MarketingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen flex flex-col bg-background">
            {/* Public nav */}
            <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 font-bold text-lg">
                        <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                            <Zap className="w-3.5 h-3.5 text-primary-foreground" />
                        </div>
                        Repurposify
                    </Link>

                    <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
                        <Link href="/#how-it-works" className="hover:text-foreground transition-colors">
                            How it works
                        </Link>
                        <Link href="/pricing" className="hover:text-foreground transition-colors">
                            Pricing
                        </Link>
                    </nav>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <Link
                            href="/login"
                            className="hidden sm:block text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                            Sign in
                        </Link>
                        <Link
                            href="/login"
                            className="inline-flex items-center px-3 sm:px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                        >
                            Get started free
                        </Link>
                    </div>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            {/* Footer */}
            <footer className="border-t border-border/50 py-8">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded bg-primary flex items-center justify-center">
                            <Zap className="w-2.5 h-2.5 text-primary-foreground" />
                        </div>
                        <span>© {new Date().getFullYear()} Repurposify</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/terms" className="hover:text-foreground transition-colors">
                            Terms
                        </Link>
                        <Link href="/privacy" className="hover:text-foreground transition-colors">
                            Privacy
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
