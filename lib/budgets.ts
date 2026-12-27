import type { IntakeOption } from '@/lib/bbwflow/options'

/**
 * Budget ranges per currency for the consultation form. Naira ranges are
 * BBWFlow's own (lib/bbwflow/options.ts). BBWFlow only knows those, so a range
 * in another currency is sent to it as "guidance" with the real range written
 * at the top of the message (app/actions/start-project.ts).
 */
export type Currency = 'NGN' | 'GBP' | 'USD' | 'EUR'

export const CURRENCIES: { code: Currency; symbol: string; label: string }[] = [
  { code: 'NGN', symbol: '₦', label: 'Naira (₦)' },
  { code: 'GBP', symbol: '£', label: 'Pounds (£)' },
  { code: 'USD', symbol: '$', label: 'US dollars ($)' },
  { code: 'EUR', symbol: '€', label: 'Euros (€)' },
]

export const GUIDANCE = 'guidance'
const STEPS = [500, 1500, 3000, 7500, 15000]
const amount = (symbol: string, value: number) => `${symbol}${value.toLocaleString('en-GB')}`

const ranges = (code: Currency, symbol: string): IntakeOption[] => [
  { value: `${code}:under_${STEPS[0]}`, label: `Under ${amount(symbol, STEPS[0])}` },
  ...STEPS.slice(1).map((to, i) => ({ value: `${code}:${STEPS[i]}_${to}`, label: `${amount(symbol, STEPS[i])} – ${amount(symbol, to)}` })),
  { value: `${code}:${STEPS[STEPS.length - 1]}_plus`, label: `${amount(symbol, STEPS[STEPS.length - 1])} and above` },
]

const FOREIGN: IntakeOption[] = CURRENCIES.filter(item => item.code !== 'NGN').flatMap(item => ranges(item.code, item.symbol))

export function budgetOptions(currency: Currency, naira: IntakeOption[]): IntakeOption[] {
  if (currency === 'NGN') return naira
  const guidance = naira.find(option => option.value === GUIDANCE) ?? { value: GUIDANCE, label: 'I need guidance' }
  return [...FOREIGN.filter(option => option.value.startsWith(`${currency}:`)), guidance]
}

/** A £, $ or € range's label, e.g. "£500 – £1,500", or null for BBWFlow's own values. */
export const foreignBudget = (value: string) => FOREIGN.find(option => option.value === value)?.label ?? null

const POUND = 'GB GG IM JE'.split(' ')
// The euro area, the rest of the EU, and neighbours that use the euro.
const EURO = 'AD AT AX BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MC ME MT NL PL PT RO SE SI SK SM VA XK'.split(' ')

/** The currency to start with for a country; the visitor can change it. */
export const currencyFor = (country: string): Currency => (country === 'NG' ? 'NGN' : POUND.includes(country) ? 'GBP' : EURO.includes(country) ? 'EUR' : 'USD')
