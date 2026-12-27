import { COUNTRIES, findCountry, type Country } from '@/lib/data/countries'

/** A full international number: +, calling code, number. */
export const INTERNATIONAL = /^\+[1-9]\d{6,14}$/

/** The number without its local prefix, or null when it doesn't have the right number of digits for the country. */
function national(digits: string, country: Country): string | null {
  const fits = (value: string) => country.lengths.includes(value.length) && (country.code !== 'NG' || /^[789][01]\d{8}$/.test(value))
  const { prefix, dial } = country
  const cut = prefix && digits.startsWith(prefix) ? digits.slice(prefix.length) : null
  // A leading 0 is never part of the number where it's the local prefix; other prefixes (1, 8…) can be.
  if (prefix.startsWith('0') && cut !== null) return fits(cut) ? cut : null
  if (fits(digits)) return digits
  if (cut !== null && fits(cut)) return cut
  // The calling code typed again without a +, e.g. 2348012345678.
  if (digits.startsWith(dial)) {
    const rest = digits.slice(dial.length)
    if (fits(rest)) return rest
    if (prefix && rest.startsWith(prefix) && fits(rest.slice(prefix.length))) return rest.slice(prefix.length)
  }
  return null
}

/**
 * What a visitor typed, as one international number ("0810 327 9654" with
 * Nigeria → "+2348103279654"), or null when it can't be right. A number typed
 * with its own + or 00 code is read with that code, whatever is selected.
 */
export function toInternational(input: string, countryCode: string): string | null {
  const text = input.trim()
  // Digits and the usual separators only (a letter is a typing mistake, not something to drop).
  if (!/^\+?[\d\s().\-/]+$/.test(text)) return null
  const digits = text.replace(/\D/g, '')
  if (!text.startsWith('+') && !digits.startsWith('00')) {
    const country = findCountry(countryCode)
    const number = national(digits, country)
    return number && `+${country.dial}${number}`
  }
  const full = text.startsWith('+') ? digits : digits.slice(2)
  const selected = findCountry(countryCode)
  const matches = COUNTRIES.filter(country => full.startsWith(country.dial))
  for (const country of [selected, ...matches].filter(item => full.startsWith(item.dial))) {
    const number = national(full.slice(country.dial.length), country)
    if (number) return `+${country.dial}${number}`
  }
  return null
}
