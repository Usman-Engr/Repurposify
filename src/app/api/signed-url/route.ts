/**
 * POST /api/signed-url
 *
 * Returns a signed download URL for a file in Supabase Storage.
 * Used by the client to fetch the audio file directly for client-side transcription.
 */

import { type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json() as { storagePath?: string };
        const { storagePath } = body;

        if (!storagePath) {
            return Response.json({ error: "storagePath is required" }, { status: 400 });
        }

        // Verify the path belongs to this user (path starts with user ID)
        if (!storagePath.startsWith(user.id)) {
            return Response.json({ error: "Forbidden" }, { status: 403 });
        }

        const { data, error } = await supabase.storage
            .from("repurposify-uploads")
            .createSignedUrl(storagePath, 3600); // 1 hour

        if (error || !data?.signedUrl) {
            return Response.json({ error: "Failed to generate signed URL" }, { status: 500 });
        }

        return Response.json({ signedUrl: data.signedUrl });
    } catch {
        return Response.json({ error: "Internal server error" }, { status: 500 });
    }
}
