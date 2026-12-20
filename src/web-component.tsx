import { StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { ErrorBoundary } from './components/ErrorBoundary'
import { LoanEmiCalculator } from './components/LoanEmiCalculator'
import { EMI_LIMITS } from './constants/loanPresets'
import {
  sanitizeBoundedNumber,
  sanitizeCurrency,
  sanitizeLoanType,
  sanitizeLocale,
  sanitizeNonce,
  sanitizeTenureUnit,
} from './utils/emi'
import type { EmiApplyPayload, EmiResult } from './types/emi'
import tailwindCss from './index.css?inline'

const OBSERVED_ATTRIBUTES = [
  'loan-type',
  'currency',
  'locale',
  'default-amount',
  'default-rate',
  'default-tenure',
  'tenure-unit',
  'nonce',
] as const

let sharedSheet: CSSStyleSheet | null = null

function getSheet(): CSSStyleSheet | null {
  if (typeof CSSStyleSheet === 'undefined' || !('replaceSync' in CSSStyleSheet.prototype)) return null
  if (!sharedSheet) {
    sharedSheet = new CSSStyleSheet()
    sharedSheet.replaceSync(tailwindCss)
  }
  return sharedSheet
}

export class LoanEmiCalculatorElement extends HTMLElement {
  static get observedAttributes(): readonly string[] {
    return OBSERVED_ATTRIBUTES
  }

  private root: Root | null = null
  private mountPoint: HTMLDivElement | null = null

  connectedCallback(): void {
    const shadow = this.shadowRoot ?? this.attachShadow({ mode: 'open' })
    if (!this.mountPoint) {
      const sheet = getSheet()
      if (sheet && 'adoptedStyleSheets' in shadow) {
        shadow.adoptedStyleSheets = [sheet]
      } else {
        const styleEl = document.createElement('style')
        const nonce = sanitizeNonce(this.getAttribute('nonce'))
        if (nonce) styleEl.setAttribute('nonce', nonce)
        styleEl.textContent = tailwindCss
        shadow.appendChild(styleEl)
      }
      this.mountPoint = document.createElement('div')
      shadow.appendChild(this.mountPoint)
    }
    if (!this.root) this.root = createRoot(this.mountPoint)
    this.renderWidget()
  }

  attributeChangedCallback(): void {
    if (this.root) this.renderWidget()
  }

  disconnectedCallback(): void {
    this.root?.unmount()
    this.root = null
  }

  private renderWidget(): void {
    if (!this.root) return
    const tenureUnit = sanitizeTenureUnit(this.getAttribute('tenure-unit'))
    this.root.render(
      <StrictMode>
        <ErrorBoundary
          onError={(err) =>
            this.dispatchEvent(new CustomEvent('emi-error', { detail: { message: err.message }, bubbles: true, composed: true }))
          }
        >
          <LoanEmiCalculator
            loanType={sanitizeLoanType(this.getAttribute('loan-type'))}
            currency={sanitizeCurrency(this.getAttribute('currency'), 'INR')}
            locale={sanitizeLocale(this.getAttribute('locale'), 'en-IN')}
            defaultAmount={sanitizeBoundedNumber(this.getAttribute('default-amount'), EMI_LIMITS.MIN_AMOUNT, EMI_LIMITS.MAX_AMOUNT, 100_000)}
            defaultRate={sanitizeBoundedNumber(this.getAttribute('default-rate'), EMI_LIMITS.MIN_RATE, EMI_LIMITS.MAX_RATE, 5)}
            defaultTenure={Math.round(sanitizeBoundedNumber(this.getAttribute('default-tenure'), tenureUnit === 'years' ? EMI_LIMITS.MIN_YEARS : EMI_LIMITS.MIN_MONTHS, tenureUnit === 'years' ? EMI_LIMITS.MAX_YEARS : EMI_LIMITS.MAX_MONTHS, 1))}
            defaultTenureUnit={tenureUnit}
            onChange={(detail: EmiResult | null) =>
              this.dispatchEvent(new CustomEvent('emi-change', { detail, bubbles: true, composed: true }))
            }
            onApply={(detail: EmiApplyPayload) =>
              this.dispatchEvent(new CustomEvent('emi-apply', { detail, bubbles: true, composed: true }))
            }
          />
        </ErrorBoundary>
      </StrictMode>
    )
  }
}

if (typeof window !== 'undefined' && 'customElements' in window && !window.customElements.get('loan-emi-calculator')) {
  window.customElements.define('loan-emi-calculator', LoanEmiCalculatorElement)
}