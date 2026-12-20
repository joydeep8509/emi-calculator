export type LoanType = 'home' | 'car' | 'personal'
export type TenureUnit = 'years' | 'months'

export interface EmiLimits {
  readonly MIN_AMOUNT: number
  readonly MAX_AMOUNT: number
  readonly MIN_RATE: number
  readonly MAX_RATE: number
  readonly MIN_YEARS: number
  readonly MAX_YEARS: number
  readonly MIN_MONTHS: number
  readonly MAX_MONTHS: number
  readonly MAX_INPUT_LENGTH: number
}

export interface LoanPreset {
  readonly id: LoanType
  readonly label: string
  readonly amount: number
  readonly rate: number
  readonly tenure: number
  readonly maxAmount: number
  readonly stepAmount: number
  readonly maxRate: number
  readonly maxYears: number
}

export interface ValidationErrors {
  readonly amount: string
  readonly rate: string
  readonly tenure: string
}

export interface ValidationResult {
  readonly isValid: boolean
  readonly errors: ValidationErrors
  readonly amount: number
  readonly rate: number
  readonly months: number
}

export interface YearlyScheduleRow {
  readonly year: number
  readonly principalPaid: number
  readonly interestPaid: number
  readonly endingBalance: number
}

export interface EmiResult {
  readonly monthlyEmi: number
  readonly totalInterest: number
  readonly totalPayment: number
  readonly principalPct: number
  readonly interestPct: number
  readonly months: number
  readonly yearlySchedule: readonly YearlyScheduleRow[]
}

export interface EmiApplyPayload {
  readonly loanType: LoanType
  readonly principal: number
  readonly rate: number
  readonly result: EmiResult
}