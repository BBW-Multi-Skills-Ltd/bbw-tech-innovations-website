import { ChevronDown } from 'lucide-react'
import { useMemo, type ReactNode } from 'react'
import type { IntakeOption } from '@/lib/bbwflow/options'
import { CURRENCIES, type Currency } from '@/lib/budgets'
import { COMMON_COUNTRIES, COUNTRIES, findCountry } from '@/lib/data/countries'

/** The consultation form's fields, in the contact form's look (labels in mono caps, underlined inputs). */
const labelClass = 'mb-0.5 block font-mono text-[10px] tracking-[0.15em] text-bbw-muted uppercase'
const inputClass = 'w-full border-0 border-b bg-transparent py-3.5 font-sans text-[15px] text-bbw-fg outline-none transition-[border-color,box-shadow] focus:border-bbw-accent focus:shadow-[0_1px_0_0_var(--bbw-accent)]'
const lineClass = (error?: string) => (error ? 'border-[#ef4444]' : 'border-bbw-border-hi')

export function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? <p id={id} role="alert" className="mt-1.5 text-[12px] text-[#ef4444]">{message}</p> : null
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      {children}
    </label>
  )
}

type InputProps = {
  name: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  type?: string
  placeholder?: string
  autoComplete?: string
  required?: boolean
  minLength?: number
  maxLength?: number
  pattern?: string
}

export function TextField({ name, label, value, onChange, error, type = 'text', ...input }: InputProps) {
  const errorId = `${name}-error`
  return (
    <Field label={label}>
      <input
        {...input}
        name={name}
        type={type}
        value={value}
        onChange={event => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${inputClass} ${lineClass(error)}`}
      />
      <FieldError id={errorId} message={error} />
    </Field>
  )
}

/** A small select that shows a short value (+234, ₦) while its list shows full names. */
function ShortSelect({ label, value, shown, onChange, children }: { label: string; value: string; shown: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <span className="relative flex shrink-0 items-center gap-1 border-b border-bbw-border-hi py-3.5 pr-1 text-[15px] text-bbw-fg focus-within:border-bbw-accent focus-within:shadow-[0_1px_0_0_var(--bbw-accent)]">
      <span aria-hidden="true">{shown}</span>
      <ChevronDown size={14} className="text-bbw-muted" aria-hidden="true" />
      <select aria-label={label} value={value} onChange={event => onChange(event.target.value)} className="absolute inset-0 size-full cursor-pointer text-[16px] opacity-0">
        {children}
      </select>
    </span>
  )
}

const option = 'bg-bbw-surface text-bbw-fg'

/** A country code and the number after it. */
export function PhoneField({ country, onCountryChange, value, onChange, error }: { country: string; onCountryChange: (code: string) => void; value: string; onChange: (value: string) => void; error?: string }) {
  const { common, others } = useMemo(() => {
    const names = new Intl.DisplayNames(['en'], { type: 'region' })
    const all = COUNTRIES.map(item => ({ ...item, name: names.of(item.code) ?? item.code })).sort((a, b) => a.name.localeCompare(b.name))
    return { common: COMMON_COUNTRIES.map(code => all.find(item => item.code === code)!), others: all.filter(item => !COMMON_COUNTRIES.includes(item.code)) }
  }, [])
  const errorId = 'whatsapp-error'
  return (
    <div>
      <label htmlFor="contact-whatsapp" className={labelClass}>WhatsApp Number</label>
      <div className="flex gap-3">
        <ShortSelect label="Country code" value={country} shown={`+${findCountry(country).dial}`} onChange={onCountryChange}>
          <optgroup label="Common" className={option}>{common.map(item => <option key={item.code} value={item.code} className={option}>{item.name} (+{item.dial})</option>)}</optgroup>
          <optgroup label="All countries" className={option}>{others.map(item => <option key={item.code} value={item.code} className={option}>{item.name} (+{item.dial})</option>)}</optgroup>
        </ShortSelect>
        <input
          id="contact-whatsapp"
          name="whatsapp"
          type="tel"
          autoComplete="tel"
          maxLength={40}
          placeholder={country === 'NG' ? '0800 000 0000' : 'Your number'}
          value={value}
          onChange={event => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`${inputClass} ${lineClass(error)} min-w-0`}
        />
      </div>
      <FieldError id={errorId} message={error} />
    </div>
  )
}

/** The budget range, in the visitor's currency. */
export function BudgetField({ currency, onCurrencyChange, value, onChange, options, error }: { currency: Currency; onCurrencyChange: (currency: Currency) => void; value: string; onChange: (value: string) => void; options: IntakeOption[]; error?: string }) {
  return (
    <div className="flex items-start gap-3">
      <div>
        <span aria-hidden="true" className={labelClass}>Currency</span>
        <ShortSelect label="Budget currency" value={currency} shown={`${CURRENCIES.find(item => item.code === currency)!.symbol} ${currency}`} onChange={code => onCurrencyChange(code as Currency)}>
          {CURRENCIES.map(item => <option key={item.code} value={item.code} className={option}>{item.label}</option>)}
        </ShortSelect>
      </div>
      <div className="min-w-0 flex-1">
        <SelectField name="budget" label="Budget" value={value} onChange={onChange} options={options} error={error} />
      </div>
    </div>
  )
}

export function SelectField({ name, label, value, onChange, options, error }: { name: string; label: string; value: string; onChange: (value: string) => void; options: IntakeOption[]; error?: string }) {
  const errorId = `${name}-error`
  return (
    <Field label={label}>
      <select
        name={name}
        required
        value={value}
        onChange={event => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${inputClass} ${lineClass(error)} cursor-pointer ${value ? '' : 'text-bbw-muted'}`}
      >
        <option value="" disabled className="bg-bbw-surface text-bbw-muted">Choose one</option>
        {options.map(option => <option key={option.value} value={option.value} className="bg-bbw-surface text-bbw-fg">{option.label}</option>)}
      </select>
      <FieldError id={errorId} message={error} />
    </Field>
  )
}

export function ProjectMessageField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  const errorId = 'message-error'
  return (
    <label className="block">
      <span className={`${labelClass} mb-2`}>What would you like help with?</span>
      <textarea
        name="message"
        required
        minLength={10}
        maxLength={5000}
        rows={5}
        value={value}
        onChange={event => onChange(event.target.value)}
        placeholder="Tell us about your business and the problem you want to solve. It’s fine if you don’t have a project in mind yet."
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`w-full resize-y rounded-md border bg-bbw-surface p-3.5 font-sans text-sm leading-[1.6] text-bbw-fg outline-none transition-[border-color,box-shadow] focus:border-bbw-accent focus:shadow-[0_0_0_1px_var(--bbw-accent)] ${error ? 'border-[#ef4444]' : 'border-bbw-border-hi'}`}
      />
      <FieldError id={errorId} message={error} />
    </label>
  )
}
