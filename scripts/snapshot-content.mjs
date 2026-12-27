// Saves what the public site reads from Supabase into lib/data/snapshot.json:
// the content visitors see if the database is paused or can't be reached
// (lib/content-snapshot.ts). Runs before every build (package.json "prebuild").
// Uses the public key, so it can only read published content. Never fails a
// build: on any problem the last saved snapshot stays as it is.
import { readFile, writeFile } from 'node:fs/promises'

const FILE = new URL('../lib/data/snapshot.json', import.meta.url)
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

const read = async path => {
  const response = await fetch(`${url}/rest/v1/${path}`, { headers: { apikey: key }, signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error(`${path.split('?')[0]}: ${response.status}`)
  return response.json()
}

try {
  if (!url || !key) throw new Error('Supabase is not configured')
  const [projects, reviews, blocks, marquee, social, settings, packages] = await Promise.all([
    read('projects?select=*&is_published=eq.true&order=sort_order'),
    read('project_reviews?select=project_id,quote,client_name,client_role,source&is_published=eq.true&order=sort_order'),
    read('case_study_blocks?select=id,project_id,block_type,section_label,data:public_data&is_published=eq.true&order=project_id,display_order'),
    read('marquee_items?select=label&is_enabled=eq.true&order=sort_order'),
    read('social_links?select=id,platform,url,is_enabled&is_enabled=eq.true&order=sort_order'),
    read('site_settings?select=setting_key,value&setting_key=in.(process_steps,technologies,privacy_policy,company_details)&order=setting_key'),
    read('service_packages?select=*&is_published=eq.true&order=sort_order,created_at'),
  ])
  if (!projects.length || !blocks.length) throw new Error('nothing to save')
  const next = `${JSON.stringify({ projects, reviews, blocks, marquee, social, settings: Object.fromEntries(settings.map(row => [row.setting_key, row.value])), packages }, null, 1)}\n`
  const before = await readFile(FILE, 'utf8').catch(() => '')
  if (before.replace(/\r\n/g, '\n') !== next) await writeFile(FILE, next)
  console.log(`Content snapshot: ${projects.length} projects, ${blocks.length} case study blocks.`)
} catch (error) {
  console.warn(`Content snapshot kept as it was (${error instanceof Error ? error.message : 'unknown problem'}).`)
}
