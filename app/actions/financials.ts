"use server";

import { cookies } from "next/headers";
import { sanitizeInput, sanitizeEmail } from "@/lib/sanitizer";
import { prisma } from "@/lib/prisma";
import { verifyJwtToken, AUTH_COOKIE_NAME } from "@/lib/auth";
import type {
  TransactionItem,
  FinancialCalculationOptions,
  ForecastMonthData,
  FinancialMetricsResult,
} from "@/types/financial";

export type {
  TransactionItem,
  FinancialCalculationOptions,
  ForecastMonthData,
  FinancialMetricsResult,
};


const SAFETY_THRESHOLD_USD = 30000;

function checkIsOverdue(tx: TransactionItem, todayStr: string): boolean {
  return tx.status === "pending" && new Date(tx.dueDate) < new Date(todayStr);
}

/**
 * Reads the authenticated user's ID from the JWT cookie.
 * Returns null if not authenticated.
 */
async function getAuthenticatedUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  const payload = verifyJwtToken(token);
  return payload?.userId ?? null;
}

/**
 * Server-Enforced Financial Calculations
 * Encapsulates core runway formulas in immutable server logic
 */
export async function calculateFinancialMetricsAction(
  transactions: TransactionItem[],
  options: FinancialCalculationOptions = {}
): Promise<FinancialMetricsResult> {
  const baseCheckingBalance = options.baseCheckingBalance ?? 35000;
  const monthlyBurn = options.monthlyBurn ?? 9000;
  const monthlyRevenue = options.monthlyRevenue ?? 12000;
  const taxWithholdingRate = options.taxWithholdingRate ?? 0.15;
  const isTaxPayerMode = options.isTaxPayerMode ?? false;
  const todayStr = options.todayStr ?? new Date().toISOString().split("T")[0];

  const dailyBurnRate = monthlyBurn > 0 ? (monthlyBurn * 12) / 365 : 1;

  const grossReceivedIncome = transactions
    .filter((t) => t.type === "income" && t.status === "received")
    .reduce((sum, t) => sum + t.amount, 0);

  const taxDeductionOnReceived = isTaxPayerMode ? grossReceivedIncome * taxWithholdingRate : 0;
  const netReceivedIncome = grossReceivedIncome - taxDeductionOnReceived;

  const totalSettledSpend = transactions
    .filter((t) => t.type === "spend" && (t.status === "paid" || t.status === "received"))
    .reduce((sum, t) => sum + t.amount, 0);

  const liquidCash = baseCheckingBalance + netReceivedIncome - totalSettledSpend;
  const liquidDays = Math.floor(liquidCash / dailyBurnRate);

  const grossPendingReceivables = transactions
    .filter((t) => t.type === "income" && t.status === "pending" && !checkIsOverdue(t, todayStr))
    .reduce((sum, t) => sum + t.amount, 0);

  const taxDeductionOnPending = isTaxPayerMode ? grossPendingReceivables * taxWithholdingRate : 0;
  const netPendingReceivables = grossPendingReceivables - taxDeductionOnPending;

  const redFlagTransactions = transactions.filter((t) => checkIsOverdue(t, todayStr));
  const redFlagCount = redFlagTransactions.length;
  const redFlagBlockedAmount = redFlagTransactions.reduce(
    (sum, t) => sum + (t.type === "income" ? t.amount : -t.amount),
    0
  );

  const projectedBuffer = liquidCash + netPendingReceivables;
  const projectedDays = Math.floor(projectedBuffer / dailyBurnRate);

  const effectiveMonthlyRevenue = monthlyRevenue * (1 - (isTaxPayerMode ? taxWithholdingRate : 0));
  const netMonthlyCashflow = effectiveMonthlyRevenue - monthlyBurn;

  const monthLabels = ["Month 1", "Month 2", "Month 3", "Month 4", "Month 5", "Month 6"];
  const cyclicalVariations = [0, -2200, 3500, -1800, 3100, 1600];
  let accumulatedBase = projectedBuffer;

  const forecastData: ForecastMonthData[] = monthLabels.map((month, idx) => {
    if (idx > 0) {
      accumulatedBase += netMonthlyCashflow;
    }
    const balance = accumulatedBase + cyclicalVariations[idx];
    const isSafe = balance >= SAFETY_THRESHOLD_USD;
    const daysRemaining = Math.max(0, Math.floor(balance / dailyBurnRate));

    return {
      month,
      balance,
      income: effectiveMonthlyRevenue,
      burn: monthlyBurn,
      netChange: netMonthlyCashflow + (cyclicalVariations[idx] - (cyclicalVariations[idx - 1] || 0)),
      isSafe,
      daysRemaining,
    };
  });

  return {
    dailyBurnRate,
    grossReceivedIncome,
    taxDeductionOnReceived,
    netReceivedIncome,
    totalSettledSpend,
    liquidCash,
    liquidDays,
    grossPendingReceivables,
    taxDeductionOnPending,
    netPendingReceivables,
    redFlagCount,
    redFlagBlockedAmount,
    projectedBuffer,
    projectedDays,
    effectiveMonthlyRevenue,
    netMonthlyCashflow,
    forecastData,
  };
}

/**
 * Fetch all transactions for the authenticated user from Supabase PostgreSQL via Prisma.
 * Returns an empty array if not authenticated or on DB error — no seed data fallback.
 */
export async function getTransactionsAction(): Promise<TransactionItem[]> {
  const userId = await getAuthenticatedUserId();
  if (!userId) return [];

  try {
    const dbTx = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return dbTx.map((t) => ({
      id: t.id,
      description: t.description,
      amount: t.amount,
      type: t.type as "income" | "spend",
      status: t.status as "received" | "paid" | "pending",
      dueDate: t.dueDate,
      category: t.category,
      clientEmail: t.clientEmail || undefined,
      isSubscription: t.isSubscription,
    }));
  } catch (err) {
    console.error("getTransactionsAction DB error:", err);
    return [];
  }
}

/**
 * Add a new transaction with server-side validation, scoped to the authenticated user.
 */
export async function addTransactionAction(data: {
  description: string;
  amount: number;
  type: "income" | "spend";
  status: "received" | "paid" | "pending";
  dueDate: string;
  category: string;
  clientEmail?: string;
  isSubscription?: boolean;
}): Promise<{ success: boolean; transaction?: TransactionItem; error?: string }> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, error: "Not authenticated." };
  }

  const cleanDesc = sanitizeInput(data.description);
  const cleanCategory = sanitizeInput(data.category);
  const cleanEmail = data.clientEmail ? sanitizeEmail(data.clientEmail) : undefined;

  if (!cleanDesc) {
    return { success: false, error: "Please enter a valid description." };
  }

  if (isNaN(data.amount) || data.amount <= 0) {
    return { success: false, error: "Please enter a valid positive dollar amount." };
  }

  if (data.type === "income" && !cleanEmail) {
    return { success: false, error: "Client email is required for incoming payment invoices." };
  }

  try {
    const created = await prisma.transaction.create({
      data: {
        userId,
        description: cleanDesc,
        amount: data.amount,
        type: data.type,
        status: data.status,
        dueDate: data.dueDate,
        category: cleanCategory || "Operations",
        clientEmail: cleanEmail,
        isSubscription: !!data.isSubscription,
      },
    });

    const newItem: TransactionItem = {
      id: created.id,
      description: created.description,
      amount: created.amount,
      type: created.type as "income" | "spend",
      status: created.status as "received" | "paid" | "pending",
      dueDate: created.dueDate,
      category: created.category,
      clientEmail: created.clientEmail || undefined,
      isSubscription: created.isSubscription,
    };

    return { success: true, transaction: newItem };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Database error creating transaction.";
    console.error("addTransactionAction DB error:", err);
    return { success: false, error: msg };
  }
}

/**
 * Toggle transaction status — only if it belongs to the authenticated user.
 */
export async function toggleTransactionStatusAction(
  id: string,
  newStatus: "received" | "paid" | "pending"
): Promise<{ success: boolean; error?: string }> {
  const userId = await getAuthenticatedUserId();
  if (!userId) return { success: false, error: "Not authenticated." };

  try {
    const tx = await prisma.transaction.findFirst({ where: { id, userId } });
    if (!tx) return { success: false, error: "Transaction not found or access denied." };

    await prisma.transaction.update({
      where: { id },
      data: { status: newStatus },
    });
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Database error updating transaction status.";
    console.error("Prisma update status failed:", err);
    return { success: false, error: msg };
  }
}

/**
 * Delete a transaction — only if it belongs to the authenticated user.
 */
export async function deleteTransactionAction(id: string): Promise<{ success: boolean; error?: string }> {
  const userId = await getAuthenticatedUserId();
  if (!userId) return { success: false, error: "Not authenticated." };

  try {
    const tx = await prisma.transaction.findFirst({ where: { id, userId } });
    if (!tx) return { success: false, error: "Transaction not found or access denied." };

    await prisma.transaction.delete({ where: { id } });
    return { success: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Database error deleting transaction.";
    console.error("Prisma delete transaction failed:", err);
    return { success: false, error: msg };
  }
}
