import { type EmailOtpType } from '@supabase/supabase-js'
import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
  const supabase = await createClient()

  // ── PKCE flow: ?code= (used by Supabase when PKCE is enabled) ──────────────
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(new URL(next, siteUrl))
    }
    const errorUrl = new URL('/auth/confirm-error', siteUrl)
    errorUrl.searchParams.set('error', error.message)
    return NextResponse.redirect(errorUrl)
  }

  // ── OTP flow: ?token_hash= (used by older Supabase or magic links) ─────────
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash })
    if (!error) {
      return NextResponse.redirect(new URL(next, siteUrl))
    }
    const errorUrl = new URL('/auth/confirm-error', siteUrl)
    errorUrl.searchParams.set('error', error.message)
    return NextResponse.redirect(errorUrl)
  }

  // ── Missing params ─────────────────────────────────────────────────────────
  const loginUrl = new URL('/login', siteUrl)
  loginUrl.searchParams.set('message', encodeURIComponent('Invalid verification link. Please sign in.'))
  return NextResponse.redirect(loginUrl)
}
