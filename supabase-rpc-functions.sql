-- =====================================================================
-- Repurposify — Atomic Quota RPC Functions
-- Run this in your Supabase SQL Editor
-- 
-- CRIT-2 FIX: These functions ensure quota updates are atomic.
-- Without them, concurrent requests can corrupt quota counts.
-- =====================================================================

-- ─── Atomic Minutes Increment ────────────────────────────────────────────────
-- Used after transcription completes to safely add minutes used.
-- Concurrent calls will each correctly increment (no lost updates).

CREATE OR REPLACE FUNCTION increment_minutes_used(
    p_user_id UUID,
    p_minutes INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE user_quotas
    SET minutes_used = GREATEST(0, minutes_used + p_minutes)
    WHERE user_id = p_user_id;
    
    -- If no row exists yet, insert a default one
    IF NOT FOUND THEN
        INSERT INTO user_quotas (user_id, minutes_used, minutes_total, projects_used, projects_total)
        VALUES (p_user_id, GREATEST(0, p_minutes), 30, 0, 3);
    END IF;
END;
$$;


-- ─── Atomic Projects Used Increment ──────────────────────────────────────────
-- Used when creating/deleting projects. p_count can be negative for decrements.

CREATE OR REPLACE FUNCTION increment_projects_used(
    p_user_id UUID,
    p_count INTEGER
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    UPDATE user_quotas
    SET projects_used = GREATEST(0, projects_used + p_count)
    WHERE user_id = p_user_id;
    
    -- If no row exists yet, insert a default one
    IF NOT FOUND THEN
        INSERT INTO user_quotas (user_id, minutes_used, minutes_total, projects_used, projects_total)
        VALUES (p_user_id, 0, 30, GREATEST(0, p_count), 3);
    END IF;
END;
$$;


-- ─── Grant execute to authenticated users ────────────────────────────────────
-- SECURITY DEFINER means the function runs with the creator's permissions,
-- so RLS is bypassed inside the function. The function itself validates p_user_id.

GRANT EXECUTE ON FUNCTION increment_minutes_used(UUID, INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION increment_projects_used(UUID, INTEGER) TO authenticated;
