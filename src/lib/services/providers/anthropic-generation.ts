/**
 * Anthropic Generation Provider
 *
 * Uses Anthropic's Claude API for content generation.
 * Implements AIProvider interface — swap by changing AI_GENERATION_PROVIDER env var.
 */

import { aiConfig } from "@/lib/config/ai.config";
import type { AIProvider, CompletionParams, CompletionResult } from "./ai-provider";

interface AnthropicMessage {
    role: "user" | "assistant";
    content: string;
}

interface AnthropicResponse {
    id: string;
    content: Array<{ type: string; text: string }>;
    model: string;
    usage: { input_tokens: number; output_tokens: number };
    stop_reason: string;
}

export class AnthropicProvider implements AIProvider {
    private readonly apiKey: string;
    private readonly model: string;
    private readonly apiUrl = "https://api.anthropic.com/v1/messages";
    private readonly apiVersion = "2023-06-01";

    constructor() {
        const key = process.env.ANTHROPIC_API_KEY;
        this.apiKey = !key || key === "your_anthropic_api_key" ? "" : key;
        this.model = aiConfig.generation.model;
    }

    get isMockMode(): boolean {
        return !this.apiKey;
    }

    async complete(params: CompletionParams): Promise<CompletionResult> {
        if (this.isMockMode) {
            return this.mockCompletion(params);
        }

        const messages: AnthropicMessage[] = [
            { role: "user", content: params.prompt },
        ];

        const body = {
            model: this.model,
            max_tokens: params.maxTokens,
            temperature: params.temperature,
            messages,
            ...(params.systemPrompt ? { system: params.systemPrompt } : {}),
        };

        const response = await fetch(this.apiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-api-key": this.apiKey,
                "anthropic-version": this.apiVersion,
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Anthropic API error: ${response.status} ${errorText}`);
        }

        const data = (await response.json()) as AnthropicResponse;
        const content = data.content.find((c) => c.type === "text")?.text ?? "";

        return {
            content,
            model: data.model,
            inputTokens: data.usage.input_tokens,
            outputTokens: data.usage.output_tokens,
        };
    }

    private mockCompletion(params: CompletionParams): CompletionResult {
        // Detect what kind of content is being requested from the prompt
        const prompt = params.prompt.toLowerCase();

        let content = "";

        if (prompt.includes("twitter") || prompt.includes("thread")) {
            content = `1/ The most important insight from this content: most people overcomplicate things that should be simple.

2/ Here's what the research actually shows: simplicity wins every time. Not because it's easy, but because it forces clarity.

3/ The framework that changed everything:
→ Identify the core problem
→ Remove everything that doesn't solve it
→ Execute relentlessly on what remains

4/ Most people skip step 2. They add features, complexity, and noise. Then wonder why nothing works.

5/ The counterintuitive truth: constraints breed creativity. Limitations force you to find the elegant solution.

6/ Action step: Take your most complex project right now. Ask yourself — what's the ONE thing that actually matters? Do that first.

7/ If this resonated, follow for more frameworks on building things that actually work. 🧵`;
        } else if (prompt.includes("linkedin")) {
            content = `The most underrated skill in business? Knowing what NOT to do.

I spent years adding complexity to every project. More features. More processes. More meetings.

Then I learned something that changed everything.

The best operators I've worked with don't ask "what should we add?" They ask "what can we remove?"

Here's the framework I now use:

→ List everything you're working on
→ Identify the 20% driving 80% of results
→ Ruthlessly cut the rest

It sounds simple. It's not easy.

But every time I've applied this, results improved within 30 days.

What's one thing you could remove from your work this week that would actually make you more effective?`;
        } else if (prompt.includes("blog") || prompt.includes("article")) {
            content = `## The Simplicity Paradox: Why Less Is Always More

### Introduction

We live in an age of complexity. More tools, more processes, more options. Yet the most successful products, businesses, and ideas share one common trait: radical simplicity.

### The Problem With Complexity

Every layer of complexity you add creates friction. Friction slows adoption. Friction kills momentum. Friction is the enemy of execution.

### The Framework

**Step 1: Identify the core**
What is the single most important thing this needs to do?

**Step 2: Remove ruthlessly**
Everything that doesn't serve the core is a liability, not an asset.

**Step 3: Execute with focus**
Simple systems executed consistently beat complex systems executed sporadically.

### Key Takeaways

- Complexity is often a symptom of unclear thinking
- The best solutions are usually the simplest ones
- Constraints force creativity

### Conclusion

Start with subtraction, not addition. The path to better results runs through simplicity.`;
        } else if (prompt.includes("newsletter") || prompt.includes("email")) {
            content = `Subject: The one thing holding your work back (it's not what you think)

Hey there,

Quick question: when did you last remove something from your work instead of adding to it?

Most of us default to addition. New feature. New process. New meeting. We think more = better.

It's not.

This week I want to share a simple framework that's helped me and dozens of people I've worked with:

**The Subtraction Test**

Before adding anything new, ask:
1. What problem does this solve?
2. Can I solve it by removing something instead?
3. What's the cost of NOT doing this?

If you can't answer #1 clearly, don't add it.

Try this on one thing this week. I'd love to hear what you remove.

Until next time,
[Your name]

P.S. Hit reply and tell me the one thing you're going to cut. I read every response.`;
        } else if (prompt.includes("context") || prompt.includes("narrative") || prompt.includes("json")) {
            content = JSON.stringify({
                summary: "This content explores the principle of simplicity in business and creative work, arguing that removing complexity leads to better outcomes than adding features or processes.",
                keyPoints: [
                    "Simplicity consistently outperforms complexity in execution",
                    "Most people default to addition when subtraction would serve better",
                    "Constraints and limitations force creative, elegant solutions",
                    "The 80/20 principle applies: 20% of efforts drive 80% of results",
                    "Ruthless prioritization is a learnable skill, not a natural talent",
                ],
                keyQuotes: [
                    "Most people skip step 2 — they add features, complexity, and noise",
                    "Constraints breed creativity — limitations force the elegant solution",
                    "The best operators don't ask what to add, they ask what to remove",
                ],
                toneAnalysis: "Conversational and direct, with a teaching tone. Uses frameworks and numbered lists. Confident but not arrogant.",
                targetAudience: "Entrepreneurs, product managers, and knowledge workers who want to improve their execution and decision-making.",
            });
        } else {
            content = `[Mock content generated for: ${params.prompt.slice(0, 100)}...]

This is placeholder content generated in mock mode. Add your ANTHROPIC_API_KEY to .env.local to generate real AI content.`;
        }

        return {
            content,
            model: `${this.model}-mock`,
            inputTokens: 0,
            outputTokens: 0,
        };
    }
}
