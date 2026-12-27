import { NextResponse, type NextRequest } from 'next/server'
import { GATE_COOKIE, gateEnabled, isValidGatePass } from '@/lib/admin/gate'

/**
 * The admin is hidden: without a pass (lib/admin/gate.ts) everything under
 * /admin answers 404, as if there were no admin here at all. The pass comes
 * from tapping the header logo, or from being signed in as a team member.
 * A first gate only: the admin still needs a team sign-in, and the database
 * rules check every read and save.
 */
export async function proxy(request: NextRequest) {
  if (gateEnabled() && !(await isValidGatePass(request.cookies.get(GATE_COOKIE)?.value))) {
    const hidden = NextResponse.rewrite(new URL('/_admin-not-found', request.url), { status: 404 })
    hidden.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return hidden
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}
