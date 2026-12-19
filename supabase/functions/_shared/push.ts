import webpush from 'npm:web-push@3.6.7'
import { adminClient } from './enquiries.ts'

/**
 * Web push to the devices that turned on enquiry notifications (table
 * push_subscriptions). Needs the function secrets VAPID_PUBLIC_KEY,
 * VAPID_PRIVATE_KEY and VAPID_SUBJECT (a mailto: or https: address). Devices
 * whose subscription has expired (404/410) are removed. Never throws: a push
 * problem must not stop an enquiry from being saved.
 */
type Payload = { title: string; body: string; url: string; tag?: string }
type Row = { id: string; endpoint: string; p256dh: string; auth: string }

function configured() {
  const publicKey = Deno.env.get('VAPID_PUBLIC_KEY')
  const privateKey = Deno.env.get('VAPID_PRIVATE_KEY')
  if (!publicKey || !privateKey) return false
  webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT') || 'https://bbwtechinnovation.com', publicKey, privateKey)
  return true
}

async function send(rows: Row[], payload: Payload) {
  const db = adminClient()
  let sent = 0
  await Promise.all(rows.map(async row => {
    try {
      await webpush.sendNotification({ endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } }, JSON.stringify(payload), { TTL: 60 * 60 * 24, urgency: 'high' })
      sent += 1
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode
      if (status === 404 || status === 410) await db.from('push_subscriptions').delete().eq('id', row.id)
      else console.error('Push failed', { status })
    }
  }))
  return sent
}

/** Every subscribed device: "New enquiry" with the sender's name. */
export async function pushNewEnquiry(name: string) {
  try {
    if (!configured()) return 0
    const { data, error } = await adminClient().from('push_subscriptions').select('id, endpoint, p256dh, auth')
    if (error || !data?.length) return 0
    return await send(data as Row[], { title: 'New enquiry', body: `${name} sent a message from the website.`, url: '/admin?tab=enquiries', tag: 'bbw-enquiry' })
  } catch (error) {
    console.error('Push skipped', { reason: error instanceof Error ? error.name : 'unknown' })
    return 0
  }
}

/** One user's devices: a test notification (Admin → Enquiries → Send a test). */
export async function pushTest(userId: string) {
  if (!configured()) throw new Error('Push notifications are not configured on the server yet.')
  const { data, error } = await adminClient().from('push_subscriptions').select('id, endpoint, p256dh, auth').eq('user_id', userId)
  if (error) throw new Error('Could not read your devices.')
  if (!data?.length) throw new Error('No device of yours has notifications turned on.')
  return await send(data as Row[], { title: 'Test notification', body: 'Notifications for new enquiries are working on this device.', url: '/admin?tab=enquiries', tag: 'bbw-test' })
}
