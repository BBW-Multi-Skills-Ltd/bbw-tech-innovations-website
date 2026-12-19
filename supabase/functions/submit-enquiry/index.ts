import { adminClient, clean, corsHeaders, notifyEnquiry, reply } from '../_shared/enquiries.ts'
import { pushNewEnquiry } from '../_shared/push.ts'

Deno.serve(async request => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return reply({ error: 'Method not allowed' }, 405)
  const body = await request.json().catch(() => null)
  const name = clean(body?.name, 100), email = clean(body?.email, 254), phone = clean(body?.phone, 40), message = clean(body?.message, 5000)
  // An email address, a phone (WhatsApp) number, or both; a given email must look like one.
  const hasEmail = email.includes('@')
  if (body?.website || !name || (email && !hasEmail) || (!hasEmail && !phone)) return reply({ error: 'Invalid enquiry.' }, 400)
  const db = adminClient()
  if (body?.kind === 'message') {
    if (!message) return reply({ error: 'Message is required.' }, 400)
    const { error } = await db.from('enquiries').insert({ kind: 'message', name, email, phone, message })
    if (error) {
      console.error('Message enquiry insert failed', { code: error.code, message: error.message, details: error.details })
      return reply({ error: 'Could not save enquiry.' }, 500)
    }
    // Email and push in parallel; neither can fail the enquiry (it's already stored for the CMS).
    await Promise.all([
      notifyEnquiry({ name, email, phone, message, video: false }).catch(() => undefined),
      pushNewEnquiry(name),
    ])
    return reply({ ok: true })
  }
  if (body?.kind !== 'video' || !Number.isFinite(body?.videoSize) || body.videoSize <= 0 || body.videoSize > 104857600) return reply({ error: 'Video must be under 100 MB.' }, 400)
  const id = crypto.randomUUID(), path = `${new Date().toISOString().slice(0, 10)}/${id}.webm`
  const { error } = await db.from('enquiries').insert({ id, kind: 'video', name, email, phone, video_path: path })
  if (error) {
    console.error('Video enquiry insert failed', { code: error.code, message: error.message, details: error.details })
    return reply({ error: 'Could not prepare video upload.' }, 500)
  }
  const { data, error: uploadError } = await db.storage.from('enquiry-videos').createSignedUploadUrl(path)
  if (uploadError || !data) return reply({ error: 'Could not prepare secure upload.' }, 500)
  return reply({ id, path, token: data.token })
})
