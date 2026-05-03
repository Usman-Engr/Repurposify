import Link from "next/link";
import Image from "next/image";
import {
    CheckCircle2,
    ArrowRight,
    Zap,
    Clock,
    TrendingUp,
    Sparkles,
    PlayCircle
} from "lucide-react";

// ─── Platform logos strip ─────────────────────────────────────────────────────

const platforms = [
    { name: "Twitter / X", emoji: "𝕏" },
    { name: "LinkedIn", emoji: "in" },
    { name: "YouTube Shorts", emoji: "▶" },
    { name: "TikTok", emoji: "♪" },
    { name: "Blog", emoji: "✍" },
    { name: "Newsletter", emoji: "✉" },
];

// ─── How it works steps ───────────────────────────────────────────────────────

const steps = [
    {
        step: "01",
        title: "Upload your content",
        description:
            "Drop in any podcast, webinar, interview, or long-form video. We support MP3, MP4, WAV, and more up to 500MB.",
    },
    {
        step: "02",
        title: "Review the transcript",
        description:
            "Our AI transcribes your audio with Whisper-large-v3. You fix names, jargon, and speaker labels in our editor — human in the loop.",
    },
    {
        step: "03",
        title: "Generate & publish",
        description:
            "Select your platforms. AI extracts the core narrative and generates platform-native content in parallel, in your exact brand voice.",
    },
];

// ─── Comparison table ─────────────────────────────────────────────────────────

const comparisonRows = [
    { feature: "10 platforms at once", repurposify: true, castmagic: false, opus: false },
    { feature: "Human-in-the-loop editing", repurposify: true, castmagic: false, opus: false },
    { feature: "Brand voice learning", repurposify: true, castmagic: false, opus: false },
    { feature: "Output quality validation", repurposify: true, castmagic: false, opus: false },
    { feature: "Configurable AI provider", repurposify: true, castmagic: false, opus: false },
    { feature: "Free tier available", repurposify: true, castmagic: true, opus: true },
];

// ─── Pricing tiers ────────────────────────────────────────────────────────────

const pricingTiers = [
    {
        name: "Free",
        price: "$0",
        period: "forever",
        description: "Try it out with no credit card required.",
        features: [
            "30 minutes / month",
            "3 projects",
            "All 10 platforms",
            "Watermarked exports",
        ],
        cta: "Get started free",
        href: "/login",
        highlighted: false,
    },
    {
        name: "Pro",
        price: "$29",
        period: "per month",
        description: "For creators who publish consistently.",
        features: [
            "600 minutes / month",
            "100 projects",
            "All 10 platforms",
            "Clean exports (no watermark)",
            "Brand voice profiles",
            "Priority support",
        ],
        cta: "Start Pro",
        href: "/login",
        highlighted: true,
    },
    {
        name: "Enterprise",
        price: "Custom",
        period: "contact us",
        description: "For teams and agencies at scale.",
        features: [
            "Unlimited minutes",
            "Unlimited projects",
            "Custom AI provider",
            "SSO & team seats",
            "SLA & dedicated support",
        ],
        cta: "Contact sales",
        href: "mailto:hello@repurposify.com",
        highlighted: false,
    },
];

// ─── Testimonials ─────────────────────────────────────────────────────────────

const testimonials = [
    {
        quote:
            "I used to spend 4 hours turning each podcast episode into social content. Now it takes 20 minutes.",
        author: "Sarah K.",
        role: "Podcast host, 50k subscribers",
    },
    {
        quote:
            "The brand voice feature is a game changer. It actually sounds like me, not a robot.",
        author: "Marcus T.",
        role: "B2B content strategist",
    },
    {
        quote:
            "We repurpose 3 webinars a week. Repurposify cut our content team's workload in half.",
        author: "Priya M.",
        role: "Head of Content, SaaS startup",
    },
];

// ─── FAQ ──────────────────────────────────────────────────────────────────────

const faqs = [
    {
        q: "What file formats do you support?",
        a: "MP3, MP4, WAV, OGG, WebM, MOV, and AVI. Free tier supports up to 500MB per file.",
    },
    {
        q: "How accurate is the transcription?",
        a: "We use Whisper-large-v3 via Groq for fast, high-accuracy transcription. You can always review and edit before generating.",
    },
    {
        q: "Can I switch AI providers?",
        a: "Yes. The platform is built provider-agnostic. You can configure Anthropic, OpenAI, or Groq via environment variables.",
    },
    {
        q: "What does 'brand voice' mean?",
        a: "You can save your tone, vocabulary, writing style examples, and words to avoid. The AI uses these to generate content that sounds like you.",
    },
    {
        q: "Is my content private?",
        a: "Yes. Files are stored in a private Supabase Storage bucket with Row Level Security. Only you can access your content.",
    },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
    return (
        <div className="bg-[#030014] min-h-screen text-slate-200 selection:bg-primary/30">
            {/* Header/Nav */}
            <header className="fixed top-0 inset-x-0 z-50 glass border-b border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-primary to-brand-secondary flex items-center justify-center shadow-lg shadow-brand-primary/20">
                            <Sparkles className="w-4 h-4 text-white" />
                        </div>
                        <span className="font-bold text-lg text-white tracking-tight">Repurposify</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link href="/login" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
                            Log in
                        </Link>
                        <Link href="/login" className="text-sm font-semibold text-white bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-all border border-white/5 shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                            Sign up
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="relative overflow-hidden pt-32 pb-24 px-4 sm:px-6">
                {/* Dynamic Background Effects */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="absolute top-[-20%] left-[20%] w-[50vw] h-[50vw] rounded-full bg-brand-primary/20 blur-[120px] animate-pulse-slow mix-blend-screen" />
                    <div className="absolute top-[20%] right-[-10%] w-[40vw] h-[40vw] rounded-full bg-brand-secondary/20 blur-[120px] animate-pulse-slow mix-blend-screen" style={{ animationDelay: '2s' }} />
                    {/* Grid pattern */}
                    <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]" opacity-20 />
                </div>

                <div className="relative max-w-5xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-medium tracking-wide uppercase mb-8 backdrop-blur-md hover:bg-white/10 transition-colors">
                        <span className="w-2 h-2 rounded-full bg-brand-secondary animate-pulse" />
                        Repurposify 2.0 is now live
                    </div>

                    <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[1.05] text-white">
                        1 Video in. <br className="hidden sm:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary via-purple-400 to-brand-secondary animate-gradient">
                            10 Viral Posts out.
                        </span>
                    </h1>

                    <p className="text-slate-400 text-lg sm:text-xl md:text-2xl max-w-3xl mx-auto mb-12 font-medium leading-relaxed">
                        Upload your podcast or long-form video. Our AI transcribes, maps your core narrative, and generates platform-native content—perfectly matched to your brand voice.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
                        <Link
                            href="/login"
                            className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-white text-black font-bold text-base hover:bg-slate-100 transition-all shadow-[0_0_40px_rgba(255,255,255,0.1)] hover:shadow-[0_0_60px_rgba(255,255,255,0.2)] hover:scale-[1.02]"
                        >
                            Start creating for free
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link
                            href="#how-it-works"
                            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl border border-white/10 text-white text-base font-semibold hover:bg-white/5 transition-colors backdrop-blur-sm"
                        >
                            <PlayCircle className="w-5 h-5" />
                            See how it works
                        </Link>
                    </div>

                    {/* Dashboard Mockup Image */}
                    <div className="relative mx-auto w-full max-w-5xl rounded-2xl border border-white/10 bg-black/40 shadow-2xl overflow-hidden glass transform perspective-[1000px] rotate-x-[2deg] hover:rotate-x-0 transition-all duration-700 ease-out animate-float">
                        <div className="absolute inset-0 bg-gradient-to-t from-[#030014] via-transparent to-transparent z-10" />
                        {/* Browser chrome */}
                        <div className="h-10 border-b border-white/10 bg-white/5 flex items-center px-4 gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500/80" />
                            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                            <div className="w-3 h-3 rounded-full bg-green-500/80" />
                        </div>
                        <Image
                            src="/hero-dashboard.png"
                            alt="Repurposify Dashboard Interface"
                            width={1920}
                            height={1080}
                            className="w-full h-auto object-cover opacity-90"
                            priority
                        />
                    </div>
                </div>
            </section>

            {/* Platform logos */}
            <section className="py-12 border-y border-white/5 bg-white/[0.02]">
                <div className="max-w-5xl mx-auto px-4 sm:px-6">
                    <p className="text-center text-xs text-slate-500 font-semibold uppercase tracking-widest mb-8">
                        Optimized content generation for
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12 opacity-70 grayscale hover:grayscale-0 transition-all duration-500">
                        {platforms.map((p) => (
                            <div
                                key={p.name}
                                className="flex items-center gap-2 text-lg font-medium text-slate-300 hover:text-white transition-colors"
                            >
                                <span className="text-2xl leading-none bg-white/10 w-10 h-10 flex items-center justify-center rounded-xl border border-white/5">{p.emoji}</span>
                                <span>{p.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section id="how-it-works" className="py-32 px-4 sm:px-6 relative">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl sm:text-5xl font-bold mb-6 text-white tracking-tight">
                            The intelligent workflow
                        </h2>
                        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                            Three steps from raw recording to a month's worth of published content across every platform.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {steps.map((step, i) => (
                            <div key={step.step} className="relative group p-8 rounded-2xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.04] transition-all hover:border-brand-primary/30">
                                <div className="absolute -inset-px bg-gradient-to-b from-brand-primary/20 to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity pointer-events-none" />
                                <div className="text-6xl font-black text-white/5 mb-6 group-hover:text-brand-primary/20 transition-colors">
                                    {step.step}
                                </div>
                                <h3 className="text-xl font-bold mb-3 text-white">{step.title}</h3>
                                <p className="text-slate-400 text-base leading-relaxed">
                                    {step.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Comparison */}
            <section className="py-32 px-4 sm:px-6 bg-[#05021a] relative border-y border-white/5">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-96 h-96 bg-brand-primary/10 blur-[100px] rounded-full pointer-events-none" />
                <div className="max-w-4xl mx-auto relative z-10">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl sm:text-5xl font-bold mb-6 text-white tracking-tight">
                            Built differently
                        </h2>
                        <p className="text-slate-400 text-lg">
                            We don't just summarize. We learn your voice and map your core narrative.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 overflow-hidden bg-black/40 backdrop-blur-xl shadow-2xl">
                        <table className="w-full text-base">
                            <thead>
                                <tr className="border-b border-white/10 bg-white/5">
                                    <th className="text-left px-6 py-5 font-semibold text-slate-300">
                                        Feature
                                    </th>
                                    <th className="px-6 py-5 font-bold text-white bg-brand-primary/10 border-x border-white/5">
                                        Repurposify
                                    </th>
                                    <th className="px-6 py-5 font-medium text-slate-500">
                                        Others
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {comparisonRows.map((row, i) => (
                                    <tr
                                        key={row.feature}
                                        className={i % 2 === 0 ? "bg-white/[0.02]" : ""}
                                    >
                                        <td className="px-6 py-4 text-slate-300 font-medium">
                                            {row.feature}
                                        </td>
                                        <td className="px-6 py-4 text-center bg-brand-primary/5 border-x border-white/5">
                                            {row.repurposify ? (
                                                <CheckCircle2 className="w-5 h-5 text-brand-primary mx-auto drop-shadow-[0_0_8px_rgba(139,92,246,0.5)]" />
                                            ) : (
                                                <span className="text-slate-600">—</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            {row.castmagic ? (
                                                <CheckCircle2 className="w-5 h-5 text-slate-500 mx-auto" />
                                            ) : (
                                                <span className="text-slate-600">—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-32 px-4 sm:px-6 relative">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-4xl sm:text-5xl font-bold text-center mb-20 text-white tracking-tight">
                        Loved by creators
                    </h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {testimonials.map((t, i) => (
                            <div
                                key={t.author}
                                className="rounded-2xl border border-white/10 bg-white/[0.02] p-8 hover:bg-white/[0.04] transition-colors relative"
                            >
                                <div className="absolute -top-4 -left-2 text-6xl text-brand-primary/20 font-serif">"</div>
                                <p className="text-lg leading-relaxed mb-8 text-slate-300 relative z-10">
                                    {t.quote}
                                </p>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-primary/50 to-brand-secondary/50 border border-white/10 flex items-center justify-center font-bold text-white">
                                        {t.author.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="text-base font-bold text-white">{t.author}</p>
                                        <p className="text-sm text-brand-primary">{t.role}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing */}
            <section id="pricing" className="py-32 px-4 sm:px-6 bg-[#05021a] border-y border-white/5 relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-brand-primary/50 to-transparent" />
                <div className="max-w-6xl mx-auto relative z-10">
                    <div className="text-center mb-20">
                        <h2 className="text-4xl sm:text-5xl font-bold mb-6 text-white tracking-tight">Simple pricing</h2>
                        <p className="text-slate-400 text-lg">
                            Start free. Upgrade when your audience grows.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {pricingTiers.map((tier) => (
                            <div
                                key={tier.name}
                                className={`rounded-3xl border p-8 flex flex-col relative overflow-hidden ${tier.highlighted
                                        ? "border-brand-primary/50 bg-brand-primary/10"
                                        : "border-white/10 bg-white/[0.02]"
                                    }`}
                            >
                                {tier.highlighted && (
                                    <>
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/30 blur-[50px] -z-10" />
                                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-brand-primary to-brand-secondary" />
                                        <div className="text-xs font-bold text-brand-primary uppercase tracking-wider mb-4 px-3 py-1 bg-brand-primary/10 rounded-full inline-block w-fit">
                                            Most popular
                                        </div>
                                    </>
                                )}
                                {!tier.highlighted && <div className="h-7 mb-4" /> /* Spacer for alignment */}

                                <h3 className="text-2xl font-bold mb-2 text-white">{tier.name}</h3>
                                <div className="mb-4">
                                    <span className="text-5xl font-black text-white">{tier.price}</span>
                                    <span className="text-slate-400 text-base ml-2">
                                        / {tier.period}
                                    </span>
                                </div>
                                <p className="text-base text-slate-400 mb-8 h-12">
                                    {tier.description}
                                </p>

                                <ul className="space-y-4 mb-10 flex-1">
                                    {tier.features.map((f) => (
                                        <li key={f} className="flex items-start gap-3 text-base text-slate-300">
                                            <CheckCircle2 className="w-5 h-5 text-brand-secondary flex-shrink-0 mt-0.5" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href={tier.href}
                                    className={`w-full text-center py-4 rounded-xl text-base font-bold transition-all ${tier.highlighted
                                            ? "bg-white text-black hover:bg-slate-100 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                                            : "border border-white/20 text-white hover:bg-white/10"
                                        }`}
                                >
                                    {tier.cta}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-32 px-4 sm:px-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-brand-primary/10 to-transparent pointer-events-none" />
                <div className="absolute bottom-[-20%] left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] bg-brand-secondary/20 blur-[150px] rounded-full pointer-events-none mix-blend-screen" />
                
                <div className="max-w-3xl mx-auto text-center relative z-10">
                    <h2 className="text-5xl sm:text-6xl font-black mb-8 text-white tracking-tight">
                        Ready to 10x your <br/> content output?
                    </h2>
                    <p className="text-slate-400 text-xl mb-12 max-w-2xl mx-auto">
                        Join creators who are saving hours every week. Start free — no
                        credit card required.
                    </p>
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-3 px-10 py-5 rounded-2xl bg-white text-black font-bold text-lg hover:scale-105 transition-transform shadow-[0_0_40px_rgba(255,255,255,0.15)]"
                    >
                        Get started free
                        <ArrowRight className="w-5 h-5" />
                    </Link>
                </div>
            </section>
            
            {/* Footer */}
            <footer className="border-t border-white/10 py-12 px-4 sm:px-6 text-center text-slate-500 text-sm">
                <div className="flex items-center justify-center gap-2 mb-4">
                    <Sparkles className="w-4 h-4 text-brand-primary" />
                    <span className="font-bold text-white">Repurposify</span>
                </div>
                <p>© {new Date().getFullYear()} Repurposify. All rights reserved.</p>
            </footer>
        </div>
    );
}
