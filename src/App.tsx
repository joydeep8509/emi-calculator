import { ErrorBoundary } from './components/ErrorBoundary'
import { LoanEmiCalculator } from './components/LoanEmiCalculator'

export default function App() {
  return (
    <ErrorBoundary>
      <LoanEmiCalculator />
    </ErrorBoundary>
  )
}