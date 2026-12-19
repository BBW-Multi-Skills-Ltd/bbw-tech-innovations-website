import { refreshPublicContent } from '@/app/actions/refresh-content'
import { supabase } from '@/lib/supabase/browser'

/** After an admin save: ask the server to refresh the public pages (best effort, as for other saves). */
export async function refreshPublicPages() {
  const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } }
  if (data.session) await refreshPublicContent(data.session.access_token).catch(() => undefined)
}
