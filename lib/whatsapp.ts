/**
 * The number from Admin → Company details as international digits for
 * wa.me, or null when unset or too short. WhatsApp links need the country
 * code: a Nigerian local number ("0901 085 1071", 11 digits starting with 0)
 * becomes 234…; "+234…" and "00234…" keep their country code.
 */
function internationalDigits(number?: string) {
  let digits = number?.replace(/\D/g, '') ?? ''
  if (digits.startsWith('00')) digits = digits.slice(2)
  else if (digits.length === 11 && digits.startsWith('0')) digits = `234${digits.slice(1)}`
  return digits.length >= 8 ? digits : null
}

/** A wa.me link for the WhatsApp number (optionally with a prefilled message), or null when no usable number is set. */
export function whatsappLink(number?: string, message?: string) {
  const digits = internationalDigits(number)
  if (!digits) return null
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message).replace(/'/g, '%27')}` : ''}`
}

/** The prefilled message for a package's button (wording from the owner). */
export const packageMessage = (name: string) => `Hello BBW Tech, I'm interested in the ${name} package.`
