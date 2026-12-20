import { TrendingUp, X } from 'lucide-react'
import { formatCurrency } from '../utils/emi'
import type { YearlyScheduleRow } from '../types/emi'

interface AmortizationModalProps {
  title: string
  schedule: readonly YearlyScheduleRow[]
  currency: string
  locale: string
  onClose: () => void
}

export function AmortizationModal({ title, schedule, currency, locale, onClose }: AmortizationModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="bg-white text-slate-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#17B182]" aria-hidden="true" />
            <h2 className="text-sm font-bold">{title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-2 px-3">Year</th>
                <th className="py-2 px-3 text-right">Principal</th>
                <th className="py-2 px-3 text-right">Interest</th>
                <th className="py-2 px-3 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {schedule.map((row) => (
                <tr key={row.year}>
                  <td className="py-2 px-3 font-medium">Year {row.year}</td>
                  <td className="py-2 px-3 text-right text-[#1E96FC] font-medium">{formatCurrency(row.principalPaid, currency, locale)}</td>
                  <td className="py-2 px-3 text-right text-[#1C3B82] font-medium">{formatCurrency(row.interestPaid, currency, locale)}</td>
                  <td className="py-2 px-3 text-right text-slate-700">{formatCurrency(row.endingBalance, currency, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}