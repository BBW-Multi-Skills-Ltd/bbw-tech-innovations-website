/** A package (pricing) on the homepage. Managed in Admin → Packages; nothing is bundled, so none show until added there. */
export interface ServicePackage {
  id: string
  name: string
  description: string
  /** What's included, one line each. */
  items: string[]
  /** As typed in the admin (e.g. "From ₦500,000"). Empty hides the price line. */
  price: string
  /** Empty: "Chat on WhatsApp" (or "Book a Consultation" without a WhatsApp number). */
  buttonText: string
  /** Empty: WhatsApp with a message naming the package (or the consultation form). */
  buttonLink: string
  isPublished: boolean
}
