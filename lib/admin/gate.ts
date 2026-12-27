// The admin is hidden: everything under /admin answers 404 unless this browser
// holds a signed pass. A short pass (10 minutes) is given out after the header
// logo is tapped enough times; a signed-in team member's browser gets a long
// one (30 days, renewed on each visit). The pass is signed (HMAC with the
// server-only ADMIN_GATE_SECRET), so it can't be made up. Web Crypto, so the
// proxy can check it too.

export const GATE_COOKIE = 'bbw_admin_gate'
export const UNLOCK_SECONDS = 10 * 60
export const MEMBER_SECONDS = 30 * 24 * 60 * 60

const encoder = new TextEncoder()

/** False until ADMIN_GATE_SECRET is set: the admin then stays open, as before. */
export const gateEnabled = () => Boolean(process.env.ADMIN_GATE_SECRET)

async function key() {
  const secret = process.env.ADMIN_GATE_SECRET
  if (!secret) return null
  return crypto.subtle.importKey('raw', encoder.encode(`admin-gate:${secret}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
}

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('')

/** A pass valid for `seconds`: "<expiry ms>.<signature>". */
export async function makeGatePass(seconds: number) {
  const k = await key()
  if (!k) return null
  const expires = String(Date.now() + seconds * 1000)
  return `${expires}.${hex(await crypto.subtle.sign('HMAC', k, encoder.encode(expires)))}`
}

export async function isValidGatePass(pass: string | undefined) {
  if (!pass) return false
  const [expires, signature] = pass.split('.')
  if (!expires || !signature || !/^\d+$/.test(expires) || Number(expires) < Date.now()) return false
  const k = await key()
  if (!k) return false
  const expected = hex(await crypto.subtle.sign('HMAC', k, encoder.encode(expires)))
  // Constant-time comparison.
  if (expected.length !== signature.length) return false
  let diff = 0
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ signature.charCodeAt(i)
  return diff === 0
}
