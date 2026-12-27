import type { SupabaseClient } from '@supabase/supabase-js'
import type { ServicePackage } from '@/lib/data/packages'
import { supabase } from '@/lib/supabase/browser'

/**
 * Packages (table service_packages, migration 20261220090000). Public reads
 * see visible packages only (Row Level Security); the admin's signed-in client
 * sees and writes all of them (CMS owners, admins and editors).
 */
export type PackageRow = { id: string; name: string; description: string; items: unknown; price: string; button_text: string | null; button_link: string | null; sort_order: number; is_published: boolean }

const TABLE = 'service_packages'
const client = (): SupabaseClient => {
  if (!supabase) throw new Error('Supabase is not configured.')
  return supabase
}

export const packageFromRow = (row: PackageRow): ServicePackage => ({
  id: row.id,
  name: row.name,
  description: row.description ?? '',
  items: Array.isArray(row.items) ? row.items.filter((item): item is string => typeof item === 'string') : [],
  price: row.price ?? '',
  buttonText: row.button_text ?? '',
  buttonLink: row.button_link ?? '',
  isPublished: row.is_published,
})

const toRow = (pkg: ServicePackage) => ({
  name: pkg.name.trim(),
  description: pkg.description.trim(),
  items: pkg.items.map(item => item.trim()).filter(Boolean),
  price: pkg.price.trim(),
  button_text: pkg.buttonText.trim() || null,
  button_link: pkg.buttonLink.trim() || null,
  is_published: pkg.isPublished,
})

/** Packages in order. With the public client: visible ones only. */
export async function fetchPackages(db: SupabaseClient = client()): Promise<ServicePackage[]> {
  const { data, error } = await db.from(TABLE).select('*').order('sort_order').order('created_at')
  if (error) throw error
  return (data as PackageRow[]).map(packageFromRow)
}

/** Adds (no id yet) or updates a package. New ones go last. */
export async function savePackage(pkg: ServicePackage, sortOrder: number): Promise<ServicePackage> {
  const row = { ...toRow(pkg), sort_order: sortOrder }
  const query = pkg.id ? client().from(TABLE).update(row).eq('id', pkg.id) : client().from(TABLE).insert(row)
  const { data, error } = await query.select('*').single()
  if (error) throw error
  return packageFromRow(data as PackageRow)
}

export async function deletePackage(id: string) {
  const { error } = await client().from(TABLE).delete().eq('id', id)
  if (error) throw error
}

export async function setPackagePublished(id: string, isPublished: boolean) {
  const { error } = await client().from(TABLE).update({ is_published: isPublished }).eq('id', id)
  if (error) throw error
}

/** Saves the order: sort_order 1, 2, 3… as given. */
export async function reorderPackages(ids: string[]) {
  const results = await Promise.all(ids.map((id, i) => client().from(TABLE).update({ sort_order: i + 1 }).eq('id', id)))
  const failed = results.find(result => result.error)
  if (failed?.error) throw failed.error
}
