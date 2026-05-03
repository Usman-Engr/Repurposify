import Link from "next/link";
import {
    CheckCircle2,
    ArrowRight,
    Zap,
    Clock,
    TrendingUp,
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
            "Our AI transcribes your audio. You fix names, jargon, and speaker labels in our editor — human in the loop.",
    },
    {
        step: "03",
        title: "Generate & publish",
        description:
            "Select your platforms. AI generates platform-native content in parallel, respecting each platform's rules and your brand voice.",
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
        <>
            {/* Hero */}
            <section className="relative overflow-hidden pt-20 pb-24 px-4 sm:px-6">
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-primary/15 rounded-full blur-[120px]" />
                </div>

                <div className="relative max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold tracking-wider uppercase mb-6">
                        <Zap className="w-3 h-3" />
                        AI Content Repurposing
                    </div>

                    <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.05]">
                        1 Video in.{" "}
                        <span className="text-gradient">10 Viral Posts out.</span>
                    </h1>

                    <p className="text-muted-foreground text-lg sm:text-xl max-w-2xl mx-auto mb-10">
                        Upload your podcast, webinar, or long-form video. Repurposify
                        transcribes, extracts your core narrative, and generates
                        platform-native content for Twitter, LinkedIn, TikTok, and 7 more —
                        in your brand voice.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
                        >
                            Start for free
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                        <Link
                            href="#how-it-works"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-colors"
                        >
                            See how it works
                        </Link>
                    </div>

                    {/* Social proof numbers */}
                    <div className="flex items-center justify-center gap-8 mt-12 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-primary" />
                            <span>Save 3+ hours per video</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-primary" />
                            <span>10 platforms at once</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Platform logos */}
            <section className="py-10 border-y border-border/50 bg-muted/30">
                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    <p className="text-center text-xs text-muted-foreground uppercase tracking-widest mb-6">
                        Generate content for
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-6">
                        {platforms.map((p) => (
                            <div
                                key={p.name}
                                className="flex items-center gap-2 text-sm text-muted-foreground"
                            >
                                <span className="text-base leading-none">{p.emoji}</span>
                                <span>{p.name}</span>
                            </div>
                        ))}
                        <span className="text-sm text-muted-foreground">+ 4 more</span>
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section id="how-it-works" className="py-24 px-4 sm:px-6">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                            How it works
                        </h2>
                        <p className="text-muted-foreground max-w-xl mx-auto">
                            Three steps from raw recording to published content across every
                            platform.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {steps.map((step) => (
                            <div key={step.step} className="relative">
                                <div className="text-5xl font-black text-primary/10 mb-4">
                                    {step.step}
                                </div>
                                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                                <p className="text-muted-foreground text-sm leading-relaxed">
                                    {step.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Comparison */}
            <section className="py-24 px-4 sm:px-6 bg-muted/20">
                <div className="max-w-3xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">
                            Why Repurposify?
                        </h2>
                        <p className="text-muted-foreground">
                            Built differently from Castmagic and Opus Clip.
                        </p>
                    </div>

                    <div className="rounded-xl border border-border overflow-hidden">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-border bg-muted/50">
                                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">
                                        Feature
                                    </th>
                                    <th className="px-4 py-3 font-semibold text-primary">
                                        Repurposify
                                    </th>
                                    <th className="px-4 py-3 font-medium text-muted-foreground">
                                        Castmagic
                                    </th>
                                    <th className="px-4 py-3 font-medium text-muted-foreground">
                                        Opus Clip
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {comparisonRows.map((row, i) => (
                                    <tr
                                        key={row.feature}
                                        className={i % 2 === 0 ? "" : "bg-muted/20"}
                                    >
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {row.feature}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {row.repurposify ? (
                                                <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" />
                                            ) : (
                                                <span className="text-muted-foreground">—</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {row.castmagic ? (
                                                <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" />
                                            ) : (
                                                <span className="text-muted-foreground">—</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {row.opus ? (
                                                <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" />
                                            ) : (
                                                <span className="text-muted-foreground">—</span>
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
            <section className="py-24 px-4 sm:px-6">
                <div className="max-w-5xl mx-auto">
                    <h2 className="text-3xl font-bold text-center mb-12">
                        What creators say
                    </h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {testimonials.map((t) => (
                            <div
                                key={t.author}
                                className="rounded-xl border border-border bg-card p-6"
                            >
                                <p className="text-sm leading-relaxed mb-4 text-muted-foreground">
                                    &ldquo;{t.quote}&rdquo;
                                </p>
                                <div>
                                    <p className="text-sm font-semibold">{t.author}</p>
                                    <p className="text-xs text-muted-foreground">{t.role}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing */}
            <section id="pricing" className="py-24 px-4 sm:px-6 bg-muted/20">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">Simple pricing</h2>
                        <p className="text-muted-foreground">
                            Start free. Upgrade when you need more.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {pricingTiers.map((tier) => (
                            <div
                                key={tier.name}
                                className={`rounded-xl border p-6 flex flex-col ${tier.highlighted
                                    ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                                    : "border-border bg-card"
                                    }`}
                            >
                                {tier.highlighted && (
                                    <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-3">
                                        Most popular
                                    </div>
                                )}
                                <h3 className="text-lg font-bold mb-1">{tier.name}</h3>
                                <div className="mb-1">
                                    <span className="text-3xl font-black">{tier.price}</span>
                                    <span className="text-muted-foreground text-sm ml-1">
                                        / {tier.period}
                                    </span>
                                </div>
                                <p className="text-sm text-muted-foreground mb-6">
                                    {tier.description}
                                </p>

                                <ul className="space-y-2 mb-8 flex-1">
                                    {tier.features.map((f) => (
                                        <li key={f} className="flex items-center gap-2 text-sm">
                                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href={tier.href}
                                    className={`w-full text-center py-2.5 rounded-lg text-sm font-semibold transition-colors ${tier.highlighted
                                        ? "bg-primary text-primary-foreground hover:bg-primary/90"
                                        : "border border-border hover:bg-muted"
                                        }`}
                                >
                                    {tier.cta}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-24 px-4 sm:px-6">
                <div className="max-w-2xl mx-auto">
                    <h2 className="text-3xl font-bold text-center mb-12">
                        Frequently asked questions
                    </h2>
                    <div className="space-y-6">
                        {faqs.map((faq) => (
                            <div key={faq.q} className="border-b border-border pb-6">
                                <h3 className="font-semibold mb-2">{faq.q}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {faq.a}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-24 px-4 sm:px-6 bg-primary/5 border-t border-primary/10">
                <div className="max-w-2xl mx-auto text-center">
                    <h2 className="text-3xl font-bold mb-4">
                        Ready to 10x your content output?
                    </h2>
                    <p className="text-muted-foreground mb-8">
                        Join creators who are saving hours every week. Start free — no
                        credit card required.
                    </p>
                    <Link
                        href="/login"
                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
                    >
                        Get started free
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </section>
        </>
    );
}
