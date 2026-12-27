'use server'

import { createHash } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { cookies, headers } from 'next/headers'
import { cmsRoles } from '@/components/auth/types'
import { GATE_COOKIE, MEMBER_SECONDS, UNLOCK_SECONDS, makeGatePass } from '@/lib/admin/gate'

// Unlocks per visitor per hour (in this server's memory, so a soft limit).
const UNLOCKS_PER_HOUR = 10
const unlocks = new Map<string, number[]>()

async function visitor() {
  const list = await headers()
  const ip = list.get('x-forwarded-for')?.split(',')[0]?.trim() || list.get('x-real-ip') || 'unknown'
  return createHash('sha256').update(ip).digest('hex')
}

async function setPass(seconds: number) {
  const pass = await makeGatePass(seconds)
  if (!pass) return false
  ;(await cookies()).set(GATE_COOKIE, pass, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/admin',
    maxAge: seconds,
  })
  return true
}

/** Called after the header logo has been tapped enough times: opens the admin sign-in for 10 minutes. */
export async function unlockAdmin(): Promise<{ ok: boolean }> {
  const id = await visitor()
  const now = Date.now()
  const recent = (unlocks.get(id) ?? []).filter(at => now - at < 60 * 60 * 1000)
  if (recent.length >= UNLOCKS_PER_HOUR) return { ok: false }
  unlocks.set(id, [...recent, now])
  if (unlocks.size > 5000) for (const [key, times] of unlocks) if (times.every(at => now - at > 60 * 60 * 1000)) unlocks.delete(key)
  return { ok: await setPass(UNLOCK_SECONDS) }
}

/**
 * Called by the admin once signed in: if the session belongs to a team member,
 * this browser keeps the admin open for 30 days (renewed on every visit).
 */
export async function keepAdminOpen(accessToken: string): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key || !accessToken) return
  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  })
  const { data: user } = await supabase.auth.getUser(accessToken)
  if (!user.user) return
  const { data } = await supabase.rpc('get_current_cms_identity').maybeSingle()
  const role = (data as { role?: string } | null)?.role
  if (!role || !cmsRoles.includes(role as (typeof cmsRoles)[number])) return
  await setPass(MEMBER_SECONDS)
}

/** Called on sign-out: this browser no longer sees the admin. */
export async function closeAdmin(): Promise<void> {
  ;(await cookies()).delete({ name: GATE_COOKIE, path: '/admin' })
}
