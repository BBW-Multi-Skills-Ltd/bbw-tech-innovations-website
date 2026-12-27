'use client'

import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { unlockAdmin } from '@/app/actions/admin-gate'

const WINDOW_MS = 1500 // taps further apart than this start the count again
// Kept outside the component, so the count survives the header remounting
// when a tap on a case study page goes to the homepage.
const taps = { n: 0, last: 0 }

/**
 * The header logo. Tapped `count` times in a row, it opens the hidden admin
 * sign-in (the server hands out the pass that unhides it). Fewer taps behave
 * like the normal home link.
 */
export default function LogoTapGate({ count, children }: { count: number; children: ReactNode }) {
  const router = useRouter()

  const onClick = (event: React.MouseEvent) => {
    const now = performance.now()
    taps.n = now - taps.last < WINDOW_MS ? taps.n + 1 : 1
    taps.last = now
    if (taps.n < count) return
    taps.n = 0
    event.preventDefault()
    unlockAdmin().then(result => { if (result.ok) router.push('/admin') }).catch(() => {})
  }

  return <span onClick={onClick} className="contents">{children}</span>
}
