import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders, reply } from '../_shared/enquiries.ts'
import { pushTest } from '../_shared/push.ts'

// Admin → Enquiries → "Send a test": a test notification to the signed-in
// CMS editor's own devices. verify_jwt is on (supabase/config.toml).
Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405)
  const authorization = request.headers.get('Authorization') ?? ''
  const db = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_ANON_KEY') ?? '', { global: { headers: { Authorization: authorization } }, auth: { persistSession: false } })
  const { data: user } = await db.auth.getUser(authorization.replace(/^Bearer\s+/i, ''))
  if (!user.user) return reply({ error: 'Sign in again.' }, 401)
  const { data: editor } = await db.rpc('is_cms_editor')
  if (editor !== true) return reply({ error: 'Only CMS editors get enquiry notifications.' }, 403)
  try {
    const sent = await pushTest(user.user.id)
    return reply({ ok: true, sent })
  } catch (error) {
    return reply({ error: error instanceof Error ? error.message : 'Could not send the test.' }, 400)
  }
})
