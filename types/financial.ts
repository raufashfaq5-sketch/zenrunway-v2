export type TransactionType = "income" | "spend";
export type TransactionStatus = "received" | "paid" | "pending";
export type CurrencyCode = "USD" | "PKR";
export type ThemeMode = "dark" | "light";
export type DashboardView = "grid" | "calendar";

export interface TransactionItem {
  id: string;
  description: string;
  amount: number; // Stored in USD baseline float
  type: TransactionType;
  status: TransactionStatus;
  dueDate: string; // ISO format: YYYY-MM-DD
  category: string;
  clientEmail?: string;
  isSubscription?: boolean; // Monthly subscription marker
}

export interface FinancialCalculationOptions {
  baseCheckingBalance?: number;
  monthlyBurn?: number;
  monthlyRevenue?: number;
  taxWithholdingRate?: number;
  isTaxPayerMode?: boolean;
  todayStr?: string;
}

export interface ForecastMonthData {
  month: string;
  balance: number;
  income: number;
  burn: number;
  netChange: number;
  isSafe: boolean;
  daysRemaining: number;
}

export interface FinancialMetricsResult {
  dailyBurnRate: number;
  grossReceivedIncome: number;
  taxDeductionOnReceived: number;
  netReceivedIncome: number;
  totalSettledSpend: number;
  liquidCash: number;
  liquidDays: number;
  grossPendingReceivables: number;
  taxDeductionOnPending: number;
  netPendingReceivables: number;
  redFlagCount: number;
  redFlagBlockedAmount: number;
  projectedBuffer: number;
  projectedDays: number;
  effectiveMonthlyRevenue: number;
  netMonthlyCashflow: number;
  forecastData: ForecastMonthData[];
}

