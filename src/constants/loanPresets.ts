import type { EmiLimits, LoanPreset, LoanType } from '../types/emi'

export const EMI_LIMITS: EmiLimits = Object.freeze({
  MIN_AMOUNT: 1000,
  MAX_AMOUNT: 100_000_000,
  MIN_RATE: 0,
  MAX_RATE: 60,
  MIN_YEARS: 1,
  MAX_YEARS: 40,
  MIN_MONTHS: 1,
  MAX_MONTHS: 480,
  MAX_INPUT_LENGTH: 16,
})

export const LOAN_PRESETS: Readonly<Record<LoanType, LoanPreset>> = Object.freeze({
  home: Object.freeze({
    id: 'home',
    label: 'Home Loan',
    amount: 100_000,
    rate: 5,
    tenure: 1,
    maxAmount: 10_000_000,
    stepAmount: 10_000,
    maxRate: 20,
    maxYears: 30,
  }),
  car: Object.freeze({
    id: 'car',
    label: 'Car Loan',
    amount: 800_000,
    rate: 9.2,
    tenure: 5,
    maxAmount: 5_000_000,
    stepAmount: 10_000,
    maxRate: 24,
    maxYears: 10,
  }),
  personal: Object.freeze({
    id: 'personal',
    label: 'Personal Loan',
    amount: 300_000,
    rate: 12.5,
    tenure: 3,
    maxAmount: 2_500_000,
    stepAmount: 5_000,
    maxRate: 30,
    maxYears: 7,
  }),
})