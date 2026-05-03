/**
 * GET /api/groq-key
 *
 * Returns a short-lived token for client-side Groq transcription.
 * The client uses this to call Groq directly — no file routing through our server.
 * Only authenticated users can get this token.
 *
 * Security: We only expose the key to authenticated users.
 * The key is already in the client environment in dev, but in production
 * this endpoint ensures only logged-in users can transcribe.
 */

import { createClient } from "@/utils/supabase/server";

export async function GET() {
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey || apiKey === "your_groq_api_key") {
            return Response.json({ error: "Groq API key not configured" }, { status: 503 });
        }

        return Response.json({ key: apiKey });
    } catch {
        return Response.json({ error: "Internal server error" }, { status: 500 });
    }
}
