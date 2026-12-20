interface EmiDonutChartProps {
  principalPct: number
  interestPct: number
  emiFormatted: string
  isValid: boolean
}

export function EmiDonutChart({ principalPct, interestPct, emiFormatted, isValid }: EmiDonutChartProps) {
  const radius = 84
  const strokeWidth = 22
  const circumference = 2 * Math.PI * radius
  const safePrincipal = isValid ? Math.min(100, Math.max(0, principalPct)) : 0
  const principalDash = (safePrincipal / 100) * circumference
  const interestDash = isValid ? Math.max(0, circumference - principalDash) : 0

  return (
    <div className="relative flex items-center justify-center w-52 h-52 mx-auto mb-6">
      <svg
        viewBox="0 0 200 200"
        className="w-full h-full -rotate-90"
        role="img"
        aria-label={isValid ? `Principal ${principalPct}% and Interest ${interestPct}%` : 'Invalid input'}
      >
        <circle cx="100" cy="100" r={radius} fill="none" stroke="#e2e8f0" strokeWidth={strokeWidth} />
        {isValid && (
          <>
            <circle cx="100" cy="100" r={radius} fill="none" stroke="#1E96FC" strokeWidth={strokeWidth} strokeDasharray={`${principalDash} ${circumference}`} />
            <circle cx="100" cy="100" r={radius} fill="none" stroke="#1C3B82" strokeWidth={strokeWidth} strokeDasharray={`${interestDash} ${circumference}`} strokeDashoffset={-principalDash} />
          </>
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#1E96FC]">EMI</span>
        <span className="mt-1 text-xl font-bold tabular-nums text-[#1C3B82]">{emiFormatted}</span>
      </div>
    </div>
  )
}