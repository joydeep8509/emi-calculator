import { EMI_LIMITS } from '../constants/loanPresets'
import type {
  EmiResult,
  LoanType,
  TenureUnit,
  ValidationResult,
  YearlyScheduleRow,
} from '../types/emi'

const DECIMAL_RE = /^\d{1,12}(\.\d{1,2})?$/
const INTEGER_RE = /^\d{1,4}$/
const ISO_CURRENCY_RE = /^[A-Z]{3}$/
const BCP47_LOCALE_RE = /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/
const CSP_NONCE_RE = /^[A-Za-z0-9+/=_-]{8,128}$/

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function sanitizeNonce(raw: string | null | undefined): string | null {
  const candidate = String(raw ?? '').trim()
  return CSP_NONCE_RE.test(candidate) ? candidate : null
}

export function sanitizeCurrency(raw: string | null | undefined, fallback = 'INR'): string {
  const candidate = String(raw ?? '').trim().toUpperCase()
  if (!ISO_CURRENCY_RE.test(candidate)) return fallback
  try {
    new Intl.NumberFormat('en-US', { style: 'currency', currency: candidate }).format(1)
    return candidate
  } catch {
    return fallback
  }
}

export function sanitizeLocale(raw: string | null | undefined, fallback = 'en-IN'): string {
  const candidate = String(raw ?? '').trim()
  if (!BCP47_LOCALE_RE.test(candidate)) return fallback
  try {
    new Intl.NumberFormat(candidate).format(1)
    return candidate
  } catch {
    return fallback
  }
}

export function sanitizeTenureUnit(raw: string | null | undefined): TenureUnit {
  return String(raw ?? '').trim().toLowerCase() === 'months' ? 'months' : 'years'
}

export function sanitizeLoanType(raw: string | null | undefined): LoanType {
  const val = String(raw ?? '').trim().toLowerCase()
  if (val === 'car' || val === 'personal') return val
  return 'home'
}

export function sanitizeBoundedNumber(
  raw: string | null | undefined,
  min: number,
  max: number,
  fallback: number
): number {
  const trimmed = String(raw ?? '').trim().slice(0, EMI_LIMITS.MAX_INPUT_LENGTH)
  if (!trimmed || !DECIMAL_RE.test(trimmed)) return fallback
  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) return fallback
  return parsed
}

export function formatCurrency(
  value: number,
  currency = 'INR',
  locale = 'en-IN',
  roundWhole = true
): string {
  if (!Number.isFinite(value)) return '—'
  const safeCurrency = sanitizeCurrency(currency)
  const safeLocale = sanitizeLocale(locale)
  try {
    return new Intl.NumberFormat(safeLocale, {
      style: 'currency',
      currency: safeCurrency,
      maximumFractionDigits: roundWhole ? 0 : 2,
      minimumFractionDigits: 0,
    }).format(roundWhole ? Math.round(value) : round2(value))
  } catch {
    return `${safeCurrency} ${Math.round(value)}`
  }
}

export function validateEmiInputs(params: {
  amountStr: string
  rateStr: string
  tenureStr: string
  tenureUnit: TenureUnit
  currency: string
  locale: string
}): ValidationResult {
  const { amountStr, rateStr, tenureStr, tenureUnit, currency, locale } = params
  let amountErr = ''
  let rateErr = ''
  let tenureErr = ''

  const cleanAmount = amountStr.slice(0, EMI_LIMITS.MAX_INPUT_LENGTH).replace(/,/g, '').trim()
  const cleanRate = rateStr.slice(0, EMI_LIMITS.MAX_INPUT_LENGTH).trim()
  const cleanTenure = tenureStr.slice(0, EMI_LIMITS.MAX_INPUT_LENGTH).trim()

  let amount = Number.NaN
  if (!cleanAmount) {
    amountErr = 'Enter a loan amount.'
  } else if (!DECIMAL_RE.test(cleanAmount)) {
    amountErr = 'Use a positive number (up to 2 decimals).'
  } else {
    amount = Number(cleanAmount)
    if (!Number.isFinite(amount) || amount < EMI_LIMITS.MIN_AMOUNT || amount > EMI_LIMITS.MAX_AMOUNT) {
      amountErr = `Must be between ${formatCurrency(EMI_LIMITS.MIN_AMOUNT, currency, locale)} and ${formatCurrency(EMI_LIMITS.MAX_AMOUNT, currency, locale)}.`
    }
  }

  let rate = Number.NaN
  if (!cleanRate) {
    rateErr = 'Enter an annual interest rate.'
  } else if (!DECIMAL_RE.test(cleanRate)) {
    rateErr = 'Enter a valid rate (0 to 60).'
  } else {
    rate = Number(cleanRate)
    if (!Number.isFinite(rate) || rate < EMI_LIMITS.MIN_RATE || rate > EMI_LIMITS.MAX_RATE) {
      rateErr = `Rate must be between ${EMI_LIMITS.MIN_RATE}% and ${EMI_LIMITS.MAX_RATE}%.`
    }
  }

  let tenureVal = Number.NaN
  const isYears = tenureUnit === 'years'
  const minT = isYears ? EMI_LIMITS.MIN_YEARS : EMI_LIMITS.MIN_MONTHS
  const maxT = isYears ? EMI_LIMITS.MAX_YEARS : EMI_LIMITS.MAX_MONTHS

  if (!cleanTenure) {
    tenureErr = `Enter tenure in ${isYears ? 'years' : 'months'}.`
  } else if (!INTEGER_RE.test(cleanTenure)) {
    tenureErr = `Enter a whole number of ${isYears ? 'years' : 'months'}.`
  } else {
    tenureVal = Number(cleanTenure)
    if (!Number.isFinite(tenureVal) || tenureVal < minT || tenureVal > maxT) {
      tenureErr = `Must be between ${minT} and ${maxT} ${isYears ? 'years' : 'months'}.`
    }
  }

  const isValid = !amountErr && !rateErr && !tenureErr
  const months = isValid ? (isYears ? tenureVal * 12 : tenureVal) : Number.NaN

  return Object.freeze({
    isValid,
    errors: Object.freeze({ amount: amountErr, rate: rateErr, tenure: tenureErr }),
    amount,
    rate,
    months,
  })
}

export function calculateEmi(principal: number, annualRate: number, months: number): EmiResult | null {
  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(months) ||
    principal < EMI_LIMITS.MIN_AMOUNT ||
    principal > EMI_LIMITS.MAX_AMOUNT ||
    annualRate < EMI_LIMITS.MIN_RATE ||
    annualRate > EMI_LIMITS.MAX_RATE ||
    months < EMI_LIMITS.MIN_MONTHS ||
    months > EMI_LIMITS.MAX_MONTHS ||
    !Number.isInteger(months)
  ) {
    return null
  }

  let monthlyEmi: number
  if (annualRate === 0) {
    monthlyEmi = principal / months
  } else {
    const monthlyRate = annualRate / (12 * 100)
    const factor = Math.pow(1 + monthlyRate, months)
    if (!Number.isFinite(factor) || factor <= 1) return null
    monthlyEmi = (principal * monthlyRate * factor) / (factor - 1)
  }

  if (!Number.isFinite(monthlyEmi)) return null

  const totalPayment = monthlyEmi * months
  const totalInterest = Math.max(0, totalPayment - principal)
  const principalPct = totalPayment > 0 ? (principal / totalPayment) * 100 : 100
  const interestPct = Math.max(0, 100 - principalPct)

  const yearlySchedule: YearlyScheduleRow[] = []
  let balance = principal
  const monthlyRate = annualRate / (12 * 100)
  const totalYears = Math.ceil(months / 12)

  for (let yr = 1; yr <= totalYears; yr++) {
    let yearPrincipal = 0
    let yearInterest = 0
    const monthsInYear = Math.min(12, months - (yr - 1) * 12)

    for (let m = 0; m < monthsInYear; m++) {
      const interestForMonth = annualRate === 0 ? 0 : balance * monthlyRate
      const principalForMonth = Math.min(balance, Math.max(0, monthlyEmi - interestForMonth))
      yearInterest += interestForMonth
      yearPrincipal += principalForMonth
      balance = Math.max(0, balance - principalForMonth)
    }

    yearlySchedule.push(
      Object.freeze({
        year: yr,
        principalPaid: round2(yearPrincipal),
        interestPaid: round2(yearInterest),
        endingBalance: round2(balance),
      })
    )
  }

  return Object.freeze({
    monthlyEmi: round2(monthlyEmi),
    totalInterest: round2(totalInterest),
    totalPayment: round2(totalPayment),
    principalPct: Math.round(principalPct * 10) / 10,
    interestPct: Math.round(interestPct * 10) / 10,
    months,
    yearlySchedule: Object.freeze(yearlySchedule),
  })
}