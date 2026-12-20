import { useState, useMemo, useEffect, useCallback } from 'react'
import { AlertCircle, ChevronDown } from 'lucide-react'
import { EMI_LIMITS, LOAN_PRESETS } from '../constants/loanPresets'
import { calculateEmi, formatCurrency, validateEmiInputs } from '../utils/emi'
import type { EmiApplyPayload, EmiResult, LoanType, TenureUnit } from '../types/emi'
import { EmiDonutChart } from './EmiDonutChart'
import { AmortizationModal } from './AmortizationModal'

export interface LoanEmiCalculatorProps {
  loanType?: LoanType
  currency?: string
  locale?: string
  defaultAmount?: number
  defaultRate?: number
  defaultTenure?: number
  defaultTenureUnit?: TenureUnit
  onChange?: (result: EmiResult | null) => void
  onApply?: (payload: EmiApplyPayload) => void
}

const INTEGER_RE = /^\d+$/

const SLIDER_CLASSES =
  'flex-1 w-full h-1.5 rounded-full bg-[#0D8263] appearance-none cursor-pointer outline-none ' +
  '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 ' +
  '[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white ' +
  '[&::-webkit-slider-thumb]:shadow-[0_0_12px_rgba(255,255,255,0.8),0_2px_6px_rgba(0,0,0,0.2)] ' +
  '[&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:border-0 ' +
  '[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-white ' +
  '[&::-moz-range-thumb]:shadow-[0_0_12px_rgba(255,255,255,0.8),0_2px_6px_rgba(0,0,0,0.2)]'

export function LoanEmiCalculator({
  loanType: initialLoanType = 'home',
  currency = 'INR',
  locale = 'en-IN',
  defaultAmount = 100_000,
  defaultRate = 5,
  defaultTenure = 1,
  defaultTenureUnit = 'years',
  onChange,
  onApply,
}: LoanEmiCalculatorProps) {
  const [loanType, setLoanType] = useState<LoanType>(initialLoanType)
  const [amountStr, setAmountStr] = useState(String(defaultAmount))
  const [rateStr, setRateStr] = useState(String(defaultRate))
  const [tenureStr, setTenureStr] = useState(String(defaultTenure))
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>(defaultTenureUnit)
  const [showModal, setShowModal] = useState(false)

  const preset = LOAN_PRESETS[loanType]

  const validation = useMemo(
    () => validateEmiInputs({ amountStr, rateStr, tenureStr, tenureUnit, currency, locale }),
    [amountStr, rateStr, tenureStr, tenureUnit, currency, locale]
  )

  const result = useMemo(() => {
    if (!validation.isValid) return null
    return calculateEmi(validation.amount, validation.rate, validation.months)
  }, [validation])

  useEffect(() => {
    onChange?.(result)
  }, [result, onChange])

  const handleSelectLoanType = useCallback((nextType: LoanType) => {
    const p = LOAN_PRESETS[nextType]
    setLoanType(nextType)
    setAmountStr(String(p.amount))
    setRateStr(String(p.rate))
    setTenureStr(String(p.tenure))
    setTenureUnit('years')
  }, [])

  const handleTenureUnitChange = useCallback(
    (nextUnit: TenureUnit) => {
      if (nextUnit === tenureUnit) return
      const trimmed = tenureStr.trim()
      if (INTEGER_RE.test(trimmed)) {
        const num = Number(trimmed)
        if (Number.isFinite(num) && num > 0) {
          const converted =
            nextUnit === 'months'
              ? Math.min(EMI_LIMITS.MAX_MONTHS, Math.max(EMI_LIMITS.MIN_MONTHS, num * 12))
              : Math.min(EMI_LIMITS.MAX_YEARS, Math.max(EMI_LIMITS.MIN_YEARS, Math.round(num / 12)))
          setTenureStr(String(converted))
        }
      }
      setTenureUnit(nextUnit)
    },
    [tenureUnit, tenureStr]
  )

  const sliderAmount = Number.isFinite(validation.amount)
    ? Math.min(preset.maxAmount, Math.max(EMI_LIMITS.MIN_AMOUNT, validation.amount))
    : preset.amount
  const sliderRate = Number.isFinite(validation.rate)
    ? Math.min(preset.maxRate, Math.max(EMI_LIMITS.MIN_RATE, validation.rate))
    : preset.rate
  const maxTenureSlider = tenureUnit === 'years' ? preset.maxYears : preset.maxYears * 12
  const sliderTenure = INTEGER_RE.test(tenureStr.trim())
    ? Math.min(maxTenureSlider, Math.max(1, Number(tenureStr.trim())))
    : preset.tenure

  return (
    <section aria-label="Loan EMI Calculator" className="min-h-screen bg-[#17B182] text-white font-sans flex items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Controls */}
        <div className="lg:col-span-7 space-y-7">
          <div>
            <span className="block text-sm font-semibold text-white/95 mb-3">Loan Type</span>
            <div role="group" aria-label="Loan Type" className="grid grid-cols-3 gap-3">
              {(Object.keys(LOAN_PRESETS) as LoanType[]).map((key) => {
                const selected = loanType === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleSelectLoanType(key)}
                    aria-pressed={selected}
                    className={`py-2.5 px-3 rounded-md text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      selected ? 'bg-[#0C7860] text-white shadow-sm' : 'bg-[#149F75] hover:bg-[#118F69] text-white/85'
                    }`}
                  >
                    {LOAN_PRESETS[key].label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label htmlFor="emi-amount" className="block text-sm font-semibold text-white/95 mb-3">Loan Amount</label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <input type="range" aria-label="Loan Amount Slider" min={EMI_LIMITS.MIN_AMOUNT} max={preset.maxAmount} step={preset.stepAmount} value={sliderAmount} onChange={(e) => setAmountStr(e.target.value)} className={SLIDER_CLASSES} />
              <input id="emi-amount" type="text" inputMode="decimal" autoComplete="off" maxLength={EMI_LIMITS.MAX_INPUT_LENGTH} value={amountStr} onChange={(e) => setAmountStr(e.target.value)} aria-invalid={Boolean(validation.errors.amount)} aria-describedby={validation.errors.amount ? 'emi-amount-err' : undefined} className={`w-full sm:w-44 rounded-md bg-white font-semibold text-sm tabular-nums px-3.5 py-2.5 shadow-sm focus:outline-none focus:ring-2 ${validation.errors.amount ? 'text-rose-900 ring-2 ring-rose-500' : 'text-slate-800 focus:ring-white/80'}`} />
            </div>
            {validation.errors.amount && (
              <p id="emi-amount-err" role="alert" className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium bg-rose-950/75 text-rose-100 rounded-md px-2.5 py-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{validation.errors.amount}</span>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="emi-rate" className="block text-sm font-semibold text-white/95 mb-3">Interest Rate</label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <input type="range" aria-label="Interest Rate Slider" min={EMI_LIMITS.MIN_RATE} max={preset.maxRate} step={0.1} value={sliderRate} onChange={(e) => setRateStr(e.target.value)} className={SLIDER_CLASSES} />
              <div className="flex items-center gap-2.5 w-full sm:w-44">
                <input id="emi-rate" type="text" inputMode="decimal" autoComplete="off" maxLength={EMI_LIMITS.MAX_INPUT_LENGTH} value={rateStr} onChange={(e) => setRateStr(e.target.value)} aria-invalid={Boolean(validation.errors.rate)} aria-describedby={validation.errors.rate ? 'emi-rate-err' : undefined} className={`flex-1 w-full rounded-md bg-white font-semibold text-sm text-center tabular-nums px-3 py-2.5 shadow-sm focus:outline-none focus:ring-2 ${validation.errors.rate ? 'text-rose-900 ring-2 ring-rose-500' : 'text-slate-800 focus:ring-white/80'}`} />
                <span className="text-xs font-medium text-white/90 shrink-0">% p.a.</span>
              </div>
            </div>
            {validation.errors.rate && (
              <p id="emi-rate-err" role="alert" className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium bg-rose-950/75 text-rose-100 rounded-md px-2.5 py-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{validation.errors.rate}</span>
              </p>
            )}
          </div>

          <div>
            <label htmlFor="emi-tenure" className="block text-sm font-semibold text-white/95 mb-3">Loan Term</label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <input type="range" aria-label="Loan Term Slider" min={1} max={maxTenureSlider} step={1} value={sliderTenure} onChange={(e) => setTenureStr(e.target.value)} className={SLIDER_CLASSES} />
              <div className="flex items-center gap-2 w-full sm:w-44">
                <input id="emi-tenure" type="text" inputMode="numeric" autoComplete="off" maxLength={EMI_LIMITS.MAX_INPUT_LENGTH} value={tenureStr} onChange={(e) => setTenureStr(e.target.value)} aria-invalid={Boolean(validation.errors.tenure)} aria-describedby={validation.errors.tenure ? 'emi-tenure-err' : undefined} className={`w-20 rounded-md bg-white font-semibold text-sm text-center tabular-nums px-2.5 py-2.5 shadow-sm focus:outline-none focus:ring-2 ${validation.errors.tenure ? 'text-rose-900 ring-2 ring-rose-500' : 'text-slate-800 focus:ring-white/80'}`} />
                <div className="relative flex-1">
                  <select aria-label="Loan Term Unit" value={tenureUnit} onChange={(e) => handleTenureUnitChange(e.target.value as TenureUnit)} className="w-full appearance-none rounded-md bg-[#0C7860] hover:bg-[#0A6752] text-white text-xs sm:text-sm font-medium pl-3 pr-7 py-2.5 shadow-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/70">
                    <option value="years">Years</option>
                    <option value="months">Months</option>
                  </select>
                  <ChevronDown className="pointer-events-none w-3.5 h-3.5 text-white/90 absolute right-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                </div>
              </div>
            </div>
            {validation.errors.tenure && (
              <p id="emi-tenure-err" role="alert" className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium bg-rose-950/75 text-rose-100 rounded-md px-2.5 py-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{validation.errors.tenure}</span>
              </p>
            )}
          </div>
        </div>

        {/* Right Summary Card */}
        <div className="lg:col-span-5 bg-white text-slate-800 rounded-xl shadow-2xl p-6 sm:p-8" aria-live="polite">
          <EmiDonutChart
            principalPct={result ? result.principalPct : 0}
            interestPct={result ? result.interestPct : 0}
            emiFormatted={result ? formatCurrency(result.monthlyEmi, currency, locale) : '—'}
            isValid={Boolean(result)}
          />

          <div className="space-y-3 text-sm mb-7">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="w-3.5 h-3.5 rounded-full bg-[#1E96FC]" />
                Principal
              </span>
              <span className="font-semibold tabular-nums">{result ? formatCurrency(validation.amount, currency, locale) : '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-slate-600">
                <span className="w-3.5 h-3.5 rounded-full bg-[#1C3B82]" />
                Interest Payable
              </span>
              <span className="font-semibold tabular-nums">{result ? formatCurrency(result.totalInterest, currency, locale) : '—'}</span>
            </div>
            <div className="flex items-start justify-between pt-2 border-t border-slate-100 font-bold text-slate-900">
              <span>Total Amount<br />Payable</span>
              <span className="tabular-nums text-base">{result ? formatCurrency(result.totalPayment, currency, locale) : '—'}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={!result}
            onClick={() => {
              if (!result) return
              onApply?.({ loanType, principal: validation.amount, rate: validation.rate, result })
              setShowModal(true)
            }}
            className="w-full py-3.5 px-5 rounded-lg bg-[#17B182] hover:bg-[#139B71] disabled:bg-slate-300 text-white font-semibold text-sm shadow-lg shadow-[#17B182]/40 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            Apply Now
          </button>
        </div>
      </div>

      {showModal && result && (
        <AmortizationModal
          title={`${preset.label} Breakdown`}
          schedule={result.yearlySchedule}
          currency={currency}
          locale={locale}
          onClose={() => setShowModal(false)}
        />
      )}
    </section>
  )
}