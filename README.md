# Loan EMI Calculator

A production-ready Loan EMI Calculator built with **React**, **TypeScript**, **Tailwind CSS v4**, and **Vite** (managed with **pnpm**), available both as a standalone React app and as an embeddable Shadow DOM Web Component (`<loan-emi-calculator>`).

## Features

- **Loan Presets**: Quick-switch presets for Home Loan, Car Loan, and Personal Loan.
- **Live Calculations**: Real-time Monthly EMI, Total Interest Payable, Total Amount Payable, SVG donut breakdown, and yearly amortization schedule.
- **Strict Validation & Security**: Bounds-checked numeric inputs (`0%` interest supported without division-by-zero), `maxLength` & non-backtracking regex validation, React `ErrorBoundary`, and Shadow DOM CSS encapsulation with optional CSP `nonce` support.
- **Flexible Tenure**: Seamless switching between Years and Months.

## Project Structure

```text
src/
├── index.css
├── main.tsx
├── App.tsx
├── web-component.tsx
├── types/emi.ts
├── constants/loanPresets.ts
├── utils/emi.ts
└── components/
    ├── ErrorBoundary.tsx
    ├── EmiDonutChart.tsx
    ├── AmortizationModal.tsx
    └── LoanEmiCalculator.tsx
```

## Getting Started

```bash
pnpm install
pnpm dev
```

## Build & Lint

```bash
pnpm lint
pnpm build
pnpm preview
```

## Web Component Usage

```html
<loan-emi-calculator
  loan-type="home"
  currency="INR"
  locale="en-IN"
  default-amount="100000"
  default-rate="5"
  default-tenure="1"
  tenure-unit="years"
></loan-emi-calculator>
```

### Custom Events

- `emi-change`: Dispatched on calculation updates (`EmiResult | null`).
- `emi-apply`: Dispatched when **Apply Now** is clicked (`{ loanType, principal, rate, result }`).
- `emi-error`: Dispatched if the internal `ErrorBoundary` catches a runtime error.