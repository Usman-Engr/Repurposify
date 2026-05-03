"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, CheckCircle2, X, Plus } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import type { BrandVoice } from "@/lib/types/database";

const TONE_OPTIONS = [
    "professional", "casual", "witty", "educational",
    "provocative", "conversational", "inspirational", "analytical",
];

interface BrandVoiceFormProps {
    brandVoice?: BrandVoice;
}

export function BrandVoiceForm({ brandVoice }: BrandVoiceFormProps) {
    const [tone, setTone] = React.useState(brandVoice?.tone ?? "professional");
    const [vocabulary, setVocabulary] = React.useState<string[]>(brandVoice?.vocabulary ?? []);
    const [vocabInput, setVocabInput] = React.useState("");
    const [avoidWords, setAvoidWords] = React.useState<string[]>(brandVoice?.avoidWords ?? []);
    const [avoidInput, setAvoidInput] = React.useState("");
    const [styleExamples, setStyleExamples] = React.useState<string[]>(
        brandVoice?.writingStyleExamples ?? [""]
    );
    const [isSaving, setIsSaving] = React.useState(false);
    const [saved, setSaved] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    function addVocab() {
        const word = vocabInput.trim();
        if (word && !vocabulary.includes(word)) {
            setVocabulary([...vocabulary, word]);
            setVocabInput("");
        }
    }

    function removeVocab(word: string) {
        setVocabulary(vocabulary.filter((w) => w !== word));
    }

    function addAvoid() {
        const word = avoidInput.trim();
        if (word && !avoidWords.includes(word)) {
            setAvoidWords([...avoidWords, word]);
            setAvoidInput("");
        }
    }

    function removeAvoid(word: string) {
        setAvoidWords(avoidWords.filter((w) => w !== word));
    }

    function updateExample(idx: number, value: string) {
        const updated = [...styleExamples];
        updated[idx] = value;
        setStyleExamples(updated);
    }

    function addExample() {
        if (styleExamples.length < 3) {
            setStyleExamples([...styleExamples, ""]);
        }
    }

    function removeExample(idx: number) {
        setStyleExamples(styleExamples.filter((_, i) => i !== idx));
    }

    async function handleSave() {
        setIsSaving(true);
        setError(null);
        setSaved(false);

        try {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error("Not authenticated");

            const { data: profile } = await supabase
                .from("profiles")
                .select("preferences")
                .eq("id", user.id)
                .single();

            const updatedBrandVoice: BrandVoice = {
                tone,
                vocabulary: vocabulary.filter(Boolean),
                writingStyleExamples: styleExamples.filter(Boolean),
                avoidWords: avoidWords.filter(Boolean),
            };

            const { error: updateError } = await supabase
                .from("profiles")
                .update({
                    preferences: {
                        ...(profile?.preferences ?? {}),
                        brandVoice: updatedBrandVoice,
                    },
                    updated_at: new Date().toISOString(),
                })
                .eq("id", user.id);

            if (updateError) throw new Error(updateError.message);

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to save");
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <div className="space-y-6">
            {/* Tone */}
            <Card>
                <CardHeader>
                    <CardTitle>Tone</CardTitle>
                    <CardDescription>How should the AI sound when writing as you?</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap gap-2">
                        {TONE_OPTIONS.map((t) => (
                            <button
                                key={t}
                                onClick={() => setTone(t)}
                                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors capitalize ${tone === t
                                        ? "border-primary bg-primary/10 text-primary"
                                        : "border-border text-muted-foreground hover:border-primary/50"
                                    }`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Vocabulary */}
            <Card>
                <CardHeader>
                    <CardTitle>Brand Vocabulary</CardTitle>
                    <CardDescription>Terms, product names, or phrases the AI should use naturally.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex gap-2">
                        <Input
                            placeholder="Add a term..."
                            value={vocabInput}
                            onChange={(e) => setVocabInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && addVocab()}
                        />
                        <Button size="icon" variant="outline" onClick={addVocab}>
                            <Plus className="w-4 h-4" />
                        </Button>
                    </div>
                    {vocabulary.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {vocabulary.map((word) => (
                                <span
                                    key={word}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-sm"
                                >
                                    {word}
                                    <button onClick={() => removeVocab(word)} className="hover:text-primary/70">
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Avoid words */}
            <Card>
                <CardHeader>
                    <CardTitle>Words to Avoid</CardTitle>
                    <CardDescription>Words or phrases the AI should never use.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="flex gap-2">
                        <Input
                            placeholder="Add a word to avoid..."
                            value={avoidInput}
                            onChange={(e) => setAvoidInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && addAvoid()}
                        />
                        <Button size="icon" variant="outline" onClick={addAvoid}>
                            <Plus className="w-4 h-4" />
                        </Button>
                    </div>
                    {avoidWords.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {avoidWords.map((word) => (
                                <span
                                    key={word}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-destructive/10 text-destructive text-sm"
                                >
                                    {word}
                                    <button onClick={() => removeAvoid(word)} className="hover:text-destructive/70">
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Writing style examples */}
            <Card>
                <CardHeader>
                    <CardTitle>Writing Style Examples</CardTitle>
                    <CardDescription>
                        Paste 1-3 examples of your writing. The AI will match your voice.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    {styleExamples.map((example, idx) => (
                        <div key={idx} className="relative">
                            <Textarea
                                placeholder={`Example ${idx + 1} — paste a paragraph you've written...`}
                                value={example}
                                onChange={(e) => updateExample(idx, e.target.value)}
                                rows={3}
                                className="pr-8"
                            />
                            {styleExamples.length > 1 && (
                                <button
                                    onClick={() => removeExample(idx)}
                                    className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    ))}
                    {styleExamples.length < 3 && (
                        <button
                            onClick={addExample}
                            className="text-sm text-primary hover:underline flex items-center gap-1"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Add another example
                        </button>
                    )}
                </CardContent>
            </Card>

            {/* Save */}
            {error && (
                <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">{error}</p>
            )}

            <Button onClick={handleSave} disabled={isSaving} className="w-full sm:w-auto">
                {isSaving ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Saving...</>
                ) : saved ? (
                    <><CheckCircle2 className="w-4 h-4 mr-2 text-green-500" />Saved!</>
                ) : (
                    "Save Brand Voice"
                )}
            </Button>
        </div>
    );
}
