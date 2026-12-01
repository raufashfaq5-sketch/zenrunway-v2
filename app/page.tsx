"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import {
  AlertTriangle,
  Sparkles,
  RefreshCw,
  Layers,
  DollarSign,
  Calendar as CalendarIcon,
  Mail,
  Send,
  X,
  Percent,
  Globe,
  Copy,
  Sun,
  Moon,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  Repeat,
  Settings,
  Search,
  Bell,
  Menu,
  Plus,
  Minus,
} from "lucide-react";
import AuthModal, { AuthTab } from "@/components/AuthModal";
import Sidebar from "@/components/Sidebar";
import KPICards from "@/components/KPICards";
import QuickAddForm, { NewTransactionPayload } from "@/components/QuickAddForm";
import CashFlowChart from "@/components/CashFlowChart";
import TransactionLedger from "@/components/TransactionLedger";
import SettingsPanel from "@/components/SettingsPanel";
import { useSecurityShield } from "@/hooks/useSecurityShield";
import {
  getTransactionsAction,
  addTransactionAction,
  toggleTransactionStatusAction,
  deleteTransactionAction,
} from "@/app/actions/financials";
import type {
  TransactionType,
  TransactionStatus,
  CurrencyCode,
  ThemeMode,
  DashboardView,
  TransactionItem,
  ForecastMonthData,
} from "@/types/financial";

export type {
  TransactionType,
  TransactionStatus,
  CurrencyCode,
  ThemeMode,
  DashboardView,
  TransactionItem,
  ForecastMonthData,
};

// Global Storage & Visual Constants
const LOCAL_STORAGE_KEY = "zenrunway_dashboard_state_v1";
const SAFETY_THRESHOLD_USD = 30000;

export default function EnhancedFinancialDashboard() {
  const [mounted, setMounted] = useState<boolean>(false);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  // --- AUTHENTICATION STATES & MODAL CONTROL ---
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<{ id: string; email: string } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authTab, setAuthTab] = useState<AuthTab>("login");
  const [initialResetToken, setInitialResetToken] = useState<string>("");
  const [initialEmail, setInitialEmail] = useState<string>("");

  // --- SIDEBAR & SEARCH NAVIGATION STATES ---
  const [sidebarTab, setSidebarTab] = useState<string>("dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showAllHistory, setShowAllHistory] = useState<boolean>(false);

  // --- LIVE FX RATE TIMESTAMP & EMAIL DISPATCH STATE ---
  const [sendingDirectEmail, setSendingDirectEmail] = useState<boolean>(false);

  // --- DYNAMIC EXCHANGE RATE & TAX CONFIGURATION STATES ---
  const [usdToPkrRate, setUsdToPkrRate] = useState<number>(278);
  const [taxWithholdingRate, setTaxWithholdingRate] = useState<number>(0.15); // 15%
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [tempPkrRate, setTempPkrRate] = useState<string>("278");
  const [tempTaxRate, setTempTaxRate] = useState<string>("15");

  // Dashboard Theme, View & Toggles
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const isDark = theme === "dark";

  const [activeView, setActiveView] = useState<DashboardView>("grid");
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);
  const [calendarYear, setCalendarYear] = useState<number>(2026);
  const [calendarMonth, setCalendarMonth] = useState<number>(7); // 0-indexed: 7 = August

  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [isTaxPayerMode, setIsTaxPayerMode] = useState<boolean>(false);

  // Automated Subscription Engine Last Processed Month
  const [lastProcessedMonth, setLastProcessedMonth] = useState<string>("2026-08");

  // Base Financial States
  const [baseCheckingBalance] = useState<number>(35000);
  const [monthlyBurn] = useState<number>(9000);
  const [monthlyRevenue] = useState<number>(12000);

  // Audit Reference Date
  const todayStr = "2026-08-14";

  // Master Transactions State — strictly initialized empty until server data loads
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);

  // Toast System
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  }, []);

  // --- CLIENT-SIDE ANTI-TAMPERING & DEVTOOLS BREACH PROTECTION ---
  useSecurityShield({
    onSecurityEvent: (reason) => {
      showToast(`SECURITY PROTECT: ${reason}`);
    },
  });

  // --- VERIFY SESSION & CHECK FOR RESET TOKEN IN URL ---
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tokenParam = params.get("resetToken");
      const emailParam = params.get("email");
      if (tokenParam) {
        setInitialResetToken(tokenParam);
        if (emailParam) setInitialEmail(emailParam);
        setAuthTab("reset");
        setIsAuthModalOpen(true);
      }
    }

    const verifyActiveSession = async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (res.ok && data.authenticated) {
          setIsAuthenticated(true);
          setCurrentUser(data.user);
        } else {
          setIsAuthenticated(false);
          setIsAuthModalOpen(true);
        }
      } catch {
        setIsAuthenticated(false);
        setIsAuthModalOpen(true);
      }
    };
    verifyActiveSession();
  }, []);

  // --- AUTOMATED LIVE USD TO PKR EXCHANGE RATE FETCH (3-TIER RESILIENT FX SERVICE) ---
  useEffect(() => {
    const fetchLiveExchangeRate = async () => {
      try {
        const cachedRate = localStorage.getItem("zenrunway_fx_pkr");
        if (cachedRate) {
          const num = parseFloat(cachedRate);
          if (!isNaN(num)) {
            setUsdToPkrRate(num);
            setTempPkrRate(String(num));
          }
        }

        const res = await fetch("/api/fx-rate");
        if (res.ok) {
          const data = await res.json();
          if (data?.rate) {
            const liveRate = data.rate;
            setUsdToPkrRate(liveRate);
            setTempPkrRate(String(liveRate));
            const timeStr =
              data.updatedAt ||
              new Date().toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });
            localStorage.setItem("zenrunway_fx_pkr", String(liveRate));
            localStorage.setItem("zenrunway_fx_time", timeStr);
          }
        }
      } catch (err) {
        console.warn("Could not fetch live exchange rates, keeping fallback/cached rate:", err);
      }
    };
    fetchLiveExchangeRate();
  }, []);

  // --- PRISMA SERVER-SIDE HYDRATION & LOCAL STORAGE PREFERENCES ---
  useEffect(() => {
    setMounted(true);
    const loadServerData = async () => {
      try {
        const serverTx = await getTransactionsAction();
        setTransactions(serverTx ?? []);
      } catch (err) {
        console.warn("Could not load transactions from server action:", err);
        setTransactions([]);
      }

      try {
        const savedRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedRaw) {
          const saved = JSON.parse(savedRaw);
          if (saved.theme) setTheme(saved.theme);
          if (saved.currency) setCurrency(saved.currency);
          if (typeof saved.isTaxPayerMode === "boolean") setIsTaxPayerMode(saved.isTaxPayerMode);
          if (typeof saved.usdToPkrRate === "number") {
            setUsdToPkrRate(saved.usdToPkrRate);
            setTempPkrRate(String(saved.usdToPkrRate));
          }
          if (typeof saved.taxWithholdingRate === "number") {
            setTaxWithholdingRate(saved.taxWithholdingRate);
            setTempTaxRate(String(saved.taxWithholdingRate * 100));
          }
          if (saved.lastProcessedMonth) setLastProcessedMonth(saved.lastProcessedMonth);
        }
      } catch (err) {
        console.warn("Could not read preferences from localStorage:", err);
      } finally {
        setIsHydrated(true);
      }
    };
    loadServerData();
  }, []);

  // --- LOCAL STORAGE PERSISTENCE (PREFERENCES ONLY — TRANSACTIONS LIVE IN PRISMA) ---
  useEffect(() => {
    if (!isHydrated) return;
    try {
      const stateToSave = {
        theme,
        currency,
        isTaxPayerMode,
        usdToPkrRate,
        taxWithholdingRate,
        lastProcessedMonth,
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (err) {
      console.warn("Could not write dashboard preferences to localStorage:", err);
    }
  }, [theme, currency, isTaxPayerMode, usdToPkrRate, taxWithholdingRate, lastProcessedMonth, isHydrated]);

  // --- AUTOMATED DATE-BASED SUBSCRIPTION ENGINE ---
  useEffect(() => {
    if (!isHydrated) return;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthNum = now.getMonth() + 1;
    const currentMonthKey = `${currentYear}-${currentMonthNum < 10 ? "0" + currentMonthNum : currentMonthNum}`;

    if (currentMonthKey > lastProcessedMonth) {
      setTransactions((prev) =>
        prev.map((t) => {
          if (t.isSubscription) {
            return { ...t, status: "pending" };
          }
          return t;
        })
      );
      setLastProcessedMonth(currentMonthKey);
      showToast(`Automated Subscription Engine: Reset recurring subscriptions to Pending for ${currentMonthKey}.`);
    }
  }, [isHydrated, lastProcessedMonth, showToast]);

  // Dynamic Currency Formatter
  const formatCurrency = (amountUSD: number): string => {
    if (currency === "PKR") {
      const pkrVal = Math.round(amountUSD * usdToPkrRate);
      return `Rs. ${pkrVal.toLocaleString("en-US")}`;
    }
    return `$${Math.round(amountUSD).toLocaleString("en-US")}`;
  };

  // Short Currency Formatter for Chart Axes
  const formatShortCurrency = (amountUSD: number): string => {
    if (currency === "PKR") {
      const pkrVal = amountUSD * usdToPkrRate;
      if (Math.abs(pkrVal) >= 1000000) {
        return `Rs ${(pkrVal / 1000000).toFixed(1)}M`;
      }
      if (Math.abs(pkrVal) >= 1000) {
        return `Rs ${(pkrVal / 1000).toFixed(0)}k`;
      }
      return `Rs ${Math.round(pkrVal)}`;
    }
    if (Math.abs(amountUSD) >= 1000) {
      return `$${(amountUSD / 1000).toFixed(0)}k`;
    }
    return `$${amountUSD}`;
  };

  // AI EMAIL REMINDER MODAL STATE
  const [emailModalTx, setEmailModalTx] = useState<TransactionItem | null>(null);
  const [customEmailSubject, setCustomEmailSubject] = useState<string>("");
  const [customEmailBody, setCustomEmailBody] = useState<string>("");
  const [copiedDraft, setCopiedDraft] = useState<boolean>(false);

  const isOverdue = useCallback(
    (tx: TransactionItem): boolean => {
      return tx.status === "pending" && new Date(tx.dueDate) < new Date(todayStr);
    },
    [todayStr]
  );

  // Manual trigger for new billing cycle
  const handleSimulateNewMonthCycle = () => {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.isSubscription) {
          const parts = t.dueDate.split("-");
          let yr = parseInt(parts[0]);
          let mo = parseInt(parts[1]) + 1;
          if (mo > 12) {
            mo = 1;
            yr += 1;
          }
          const newDueDate = `${yr}-${mo < 10 ? "0" + mo : mo}-${parts[2]}`;
          return { ...t, status: "pending", dueDate: newDueDate };
        }
        return t;
      })
    );
    showToast("New Billing Cycle Triggered! Recurring subscriptions set to Pending for the new month.");
  };

  const handleOpenEmailModal = (tx: TransactionItem) => {
    setEmailModalTx(tx);
    const overdueDays = Math.max(
      1,
      Math.floor((new Date(todayStr).getTime() - new Date(tx.dueDate).getTime()) / 86400000)
    );
    const displayAmt = formatCurrency(tx.amount);

    const subject = `URGENT REMINDER: Overdue ${tx.isSubscription ? "Subscription / " : ""}Invoice #${tx.id.toUpperCase()} - ${tx.description}`;
    const body = `Dear ${tx.description} Billing Team,

I hope this message finds you well.

This is an automated priority reminder regarding ${tx.isSubscription ? "Monthly Subscription " : ""}Invoice #${tx.id.toUpperCase()} (${tx.description}) in the amount of ${displayAmt}, which was due on ${tx.dueDate} and is now ${overdueDays} days past due.

To avoid service disruptions or account locks, please confirm payment processing at your earliest convenience.

Payment Method: Wire Transfer / Direct Deposit
Reference: Invoice #${tx.id.toUpperCase()}

Thank you for your prompt attention.

Best regards,
Treasury Operations
ZenRunway Financial Controller`;

    setCustomEmailSubject(subject);
    setCustomEmailBody(body);
    setCopiedDraft(false);
  };

  const handleSendOneClickEmail = () => {
    if (!emailModalTx) return;
    const recipient = emailModalTx.clientEmail || "billing@client.com";
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(customEmailSubject)}&body=${encodeURIComponent(customEmailBody)}`;
    window.open(mailtoUrl, "_blank");
    showToast(`Launching direct email client for ${recipient}...`);
  };

  const handleCopyEmailDraft = async () => {
    try {
      await navigator.clipboard.writeText(`${customEmailSubject}\n\n${customEmailBody}`);
      setCopiedDraft(true);
      setTimeout(() => setCopiedDraft(false), 2500);
      showToast("Email draft copied to clipboard!");
    } catch {
      showToast("Clipboard copy failed. Please copy text manually.");
    }
  };

  // --- CSV REPORT EXPORT FUNCTIONALITY ---
  const handleExportCSV = (itemsToExport: TransactionItem[] = transactions) => {
    if (itemsToExport.length === 0) {
      showToast("No transaction data available to export.");
      return;
    }

    const headers = [
      "ID",
      "Description",
      "Amount USD",
      "Type",
      "Status",
      "Due Date",
      "Category",
      "Client Email",
      "Subscription",
    ];
    const rows = itemsToExport.map((t) => [
      `"${t.id}"`,
      `"${t.description.replace(/"/g, '""')}"`,
      t.amount,
      `"${t.type}"`,
      `"${t.status}"`,
      `"${t.dueDate}"`,
      `"${t.category.replace(/"/g, '""')}"`,
      `"${t.clientEmail ? t.clientEmail.replace(/"/g, '""') : ""}"`,
      t.isSubscription ? "Yes" : "No",
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    const todayFilename = new Date().toISOString().split("T")[0];
    link.setAttribute("download", `ZenRunway_Financial_Ledger_${todayFilename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Exported ${itemsToExport.length} transactions to CSV report!`);
  };

  // --- FINANCIAL METRICS ---
  const dailyBurnRate = useMemo(() => {
    return monthlyBurn > 0 ? (monthlyBurn * 12) / 365 : 1;
  }, [monthlyBurn]);

  const grossReceivedIncome = useMemo(() => {
    return transactions
      .filter((t) => t.type === "income" && t.status === "received")
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const taxDeductionOnReceived = useMemo(() => {
    return isTaxPayerMode ? grossReceivedIncome * taxWithholdingRate : 0;
  }, [grossReceivedIncome, isTaxPayerMode, taxWithholdingRate]);

  const netReceivedIncome = useMemo(() => {
    return grossReceivedIncome - taxDeductionOnReceived;
  }, [grossReceivedIncome, taxDeductionOnReceived]);

  const totalSettledSpend = useMemo(() => {
    return transactions
      .filter((t) => t.type === "spend" && (t.status === "paid" || t.status === "received"))
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const liquidCash = useMemo(() => {
    return baseCheckingBalance + netReceivedIncome - totalSettledSpend;
  }, [baseCheckingBalance, netReceivedIncome, totalSettledSpend]);

  const liquidDays = useMemo(() => {
    return Math.floor(liquidCash / dailyBurnRate);
  }, [liquidCash, dailyBurnRate]);

  const grossPendingReceivables = useMemo(() => {
    return transactions
      .filter((t) => t.type === "income" && t.status === "pending" && !isOverdue(t))
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, isOverdue]);

  const taxDeductionOnPending = useMemo(() => {
    return isTaxPayerMode ? grossPendingReceivables * taxWithholdingRate : 0;
  }, [grossPendingReceivables, isTaxPayerMode, taxWithholdingRate]);

  const netPendingReceivables = useMemo(() => {
    return grossPendingReceivables - taxDeductionOnPending;
  }, [grossPendingReceivables, taxDeductionOnPending]);

  const redFlagTransactions = useMemo(() => {
    return transactions.filter((t) => isOverdue(t));
  }, [transactions, isOverdue]);

  const redFlagBlockedAmount = useMemo(() => {
    return redFlagTransactions.reduce((sum, t) => sum + (t.type === "income" ? t.amount : -t.amount), 0);
  }, [redFlagTransactions]);

  const projectedBuffer = useMemo(() => {
    return liquidCash + netPendingReceivables;
  }, [liquidCash, netPendingReceivables]);

  const projectedDays = useMemo(() => {
    return Math.floor(projectedBuffer / dailyBurnRate);
  }, [projectedBuffer, dailyBurnRate]);

  const effectiveMonthlyRevenue = useMemo(() => {
    return monthlyRevenue * (1 - (isTaxPayerMode ? taxWithholdingRate : 0));
  }, [monthlyRevenue, isTaxPayerMode, taxWithholdingRate]);

  const netMonthlyCashflow = useMemo(() => {
    return effectiveMonthlyRevenue - monthlyBurn;
  }, [effectiveMonthlyRevenue, monthlyBurn]);

  const forecastData = useMemo<ForecastMonthData[]>(() => {
    const monthLabels = ["Month 1", "Month 2", "Month 3", "Month 4", "Month 5", "Month 6"];
    const cyclicalVariations = [0, -2200, 3500, -1800, 3100, 1600];
    let accumulatedBase = projectedBuffer;

    return monthLabels.map((month, idx) => {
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
  }, [projectedBuffer, netMonthlyCashflow, effectiveMonthlyRevenue, monthlyBurn, dailyBurnRate]);

  // AUTHENTICATION & SESSION HANDLERS
  const handleAuthSuccess = (userData: { id: string; email: string }) => {
    setCurrentUser(userData);
    setIsAuthenticated(true);
    setIsAuthModalOpen(false);
    showToast(`Authenticated session active: Welcome, ${userData.email}`);
    getTransactionsAction().then((tx) => setTransactions(tx ?? []));
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {}
    setIsAuthenticated(false);
    setCurrentUser(null);
    setTransactions([]);
    setAuthTab("login");
    setIsAuthModalOpen(true);
    showToast("Logged out of ZenRunway Financial Engine.");
  };

  // DIRECT BACKGROUND EMAIL SENDER VIA NEXT.JS API ROUTE
  const handleSendDirectEmailNow = async () => {
    if (!emailModalTx) return;
    setSendingDirectEmail(true);
    try {
      const recipient = emailModalTx.clientEmail || "billing@client.com";
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: recipient,
          subject: customEmailSubject,
          bodyText: customEmailBody,
          invoiceId: emailModalTx.id,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Direct email dispatch failed.");
      }

      showToast(`Email dispatched directly to ${recipient} via ZenRunway AI Mail Gateway!`);
      setEmailModalTx(null);
    } catch (err: any) {
      showToast(`Direct email failed: ${err.message}`);
    } finally {
      setSendingDirectEmail(false);
    }
  };

  // TRANSACTION SUBMIT HANDLER WITH OPTIMISTIC UI + DB SYNC
  const handleAddTransaction = async (payload: NewTransactionPayload) => {
    const tempId = `tx-${Date.now()}`;
    const newTx: TransactionItem = {
      id: tempId,
      ...payload,
    };

    const nextTransactions = [newTx, ...transactions];
    setTransactions(nextTransactions);

    // Persist to Database via Server Action and reconcile generated DB UUID
    try {
      const result = await addTransactionAction(payload);
      if (result.success && result.transaction) {
        const persistedTx = result.transaction;
        setTransactions((prev) => prev.map((t) => (t.id === tempId ? persistedTx : t)));
      } else if (result.error) {
        showToast(result.error);
      }
    } catch {
      showToast("Failed to save transaction to database.");
    }

    // Dispatch Server-Side Validation API Call
    fetch("/api/validate-financials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        transactions: nextTransactions,
        baseCheckingBalance,
        monthlyBurn,
        taxWithholdingRate,
        isTaxPayerMode,
      }),
    }).catch(() => {});

    if (newTx.type === "spend" && newTx.status === "paid") {
      showToast(`Added Paid Spend entry "${newTx.description}". Updated Liquid Cash & Buffer!`);
    } else if (newTx.status === "received") {
      showToast(`Added Settled Income "${newTx.description}". Updated Liquid Cash & Buffer!`);
    } else if (isOverdue(newTx)) {
      showToast(`Added ${newTx.description} past due date. Flagged as OVERDUE RED FLAG!`);
    } else {
      showToast(`Added Pending ${newTx.type.toUpperCase()} "${newTx.description}". Extended Projected Buffer!`);
    }
  };

  const handleToggleStatus = (id: string) => {
    setTransactions((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const newStatus: TransactionStatus =
            t.type === "spend"
              ? t.status === "pending"
                ? "paid"
                : "pending"
              : t.status === "pending"
              ? "received"
              : "pending";
          const actionText =
            newStatus === "paid"
              ? "SETTLED as PAID"
              : newStatus === "received"
              ? "SETTLED as RECEIVED"
              : "Marked as PENDING";
          showToast(`Transaction "${t.description}" ${actionText}. Metrics recalculated!`);

          toggleTransactionStatusAction(id, newStatus).catch(() => {});

          return { ...t, status: newStatus };
        }
        return t;
      })
    );
  };

  const handleDeleteTransaction = (id: string, description: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    deleteTransactionAction(id).catch(() => {});
    showToast(`Removed transaction "${description}". Updated ledger.`);
  };

  // CALENDAR DATA COMPUTATION
  const calendarMonthData = useMemo(() => {
    const firstDay = new Date(calendarYear, calendarMonth, 1);
    const lastDay = new Date(calendarYear, calendarMonth + 1, 0);
    const startDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const days: Array<{
      dateStr: string;
      dayNum: number;
      isCurrentMonth: boolean;
      transactions: TransactionItem[];
    }> = [];

    const prevMonthLastDay = new Date(calendarYear, calendarMonth, 0).getDate();

    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const dayNum = prevMonthLastDay - i;
      const prevMonth = calendarMonth === 0 ? 11 : calendarMonth - 1;
      const prevYear = calendarMonth === 0 ? calendarYear - 1 : calendarYear;
      const mStr = prevMonth + 1 < 10 ? `0${prevMonth + 1}` : `${prevMonth + 1}`;
      const dStr = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
      const dateStr = `${prevYear}-${mStr}-${dStr}`;

      days.push({
        dateStr,
        dayNum,
        isCurrentMonth: false,
        transactions: transactions.filter((t) => t.dueDate === dateStr),
      });
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = calendarMonth + 1 < 10 ? `0${calendarMonth + 1}` : `${calendarMonth + 1}`;
      const dStr = d < 10 ? `0${d}` : `${d}`;
      const dateStr = `${calendarYear}-${mStr}-${dStr}`;

      days.push({
        dateStr,
        dayNum: d,
        isCurrentMonth: true,
        transactions: transactions.filter((t) => t.dueDate === dateStr),
      });
    }

    const totalCells = days.length > 35 ? 42 : 35;
    const nextPadding = totalCells - days.length;
    for (let d = 1; d <= nextPadding; d++) {
      const nextMonth = calendarMonth === 11 ? 0 : calendarMonth + 1;
      const nextYear = calendarMonth === 11 ? calendarYear + 1 : calendarYear;
      const mStr = nextMonth + 1 < 10 ? `0${nextMonth + 1}` : `${nextMonth + 1}`;
      const dStr = d < 10 ? `0${d}` : `${d}`;
      const dateStr = `${nextYear}-${mStr}-${dStr}`;

      days.push({
        dateStr,
        dayNum: d,
        isCurrentMonth: false,
        transactions: transactions.filter((t) => t.dueDate === dateStr),
      });
    }

    return {
      monthName: monthNames[calendarMonth],
      year: calendarYear,
      days,
    };
  }, [calendarYear, calendarMonth, transactions]);

  const handlePrevMonth = () => {
    if (calendarMonth === 0) {
      setCalendarMonth(11);
      setCalendarYear((y) => y - 1);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarMonth(0);
      setCalendarYear((y) => y + 1);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  // DISPLAYED TRANSACTIONS WITH SEARCH QUERY & DATE FILTERING
  const displayedLedgerTransactions = useMemo(() => {
    let list = transactions;
    if (selectedCalendarDate) {
      list = list.filter((t) => t.dueDate === selectedCalendarDate);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.clientEmail && t.clientEmail.toLowerCase().includes(q)) ||
          t.id.toLowerCase().includes(q)
      );
    }
    return list;
  }, [transactions, selectedCalendarDate, searchQuery]);

  if (!mounted || !isHydrated) {
    return (
      <div className={`min-h-screen font-sans ${isDark ? "bg-[#0B0F17] text-[#d4e4fa]" : "bg-[#F8FAFC] text-slate-900"}`}>
        <div className="flex">
          <div
            className={`hidden lg:block w-[264px] h-screen border-r p-6 space-y-6 ${
              isDark ? "bg-[#0B0F17] border-[rgba(255,255,255,0.08)]" : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#182030] skeleton-shimmer" />
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-[#182030] rounded w-3/4 skeleton-shimmer" />
                <div className="h-3 bg-[#182030] rounded w-1/2 skeleton-shimmer" />
              </div>
            </div>
            <div className="space-y-3 pt-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-9 bg-[#182030] rounded-xl skeleton-shimmer" />
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-screen flex flex-col">
            <div
              className={`h-16 border-b px-6 flex items-center justify-between ${
                isDark ? "border-[rgba(255,255,255,0.08)]" : "border-slate-200"
              }`}
            >
              <div className="h-9 bg-[#182030] rounded-xl w-64 skeleton-shimmer" />
              <div className="flex gap-3">
                <div className="h-9 bg-[#182030] rounded-xl w-24 skeleton-shimmer" />
                <div className="h-9 bg-[#182030] rounded-xl w-24 skeleton-shimmer" />
              </div>
            </div>

            <div className="p-6 space-y-6 flex-1 max-w-7xl w-full mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className={`h-48 rounded-2xl border p-5 space-y-4 ${
                      isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)]" : "bg-white border-slate-200"
                    }`}
                  >
                    <div className="h-4 bg-[#182030] rounded w-1/2 skeleton-shimmer" />
                    <div className="h-8 bg-[#182030] rounded w-3/4 skeleton-shimmer" />
                    <div className="h-16 bg-[#182030] rounded-xl skeleton-shimmer" />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div
                  className={`lg:col-span-2 h-[420px] rounded-2xl border p-6 space-y-4 ${
                    isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)]" : "bg-white border-slate-200"
                  }`}
                >
                  <div className="h-5 bg-[#182030] rounded w-1/3 skeleton-shimmer" />
                  <div className="h-[320px] bg-[#182030]/40 rounded-xl skeleton-shimmer flex items-center justify-center">
                    <div className="flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
                      <Sparkles className="w-4 h-4 text-[#10B981] animate-spin" />
                      <span>Initializing ZenRunway Financial Engine...</span>
                    </div>
                  </div>
                </div>

                <div
                  className={`h-[420px] rounded-2xl border p-5 space-y-3 ${
                    isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)]" : "bg-white border-slate-200"
                  }`}
                >
                  <div className="h-5 bg-[#182030] rounded w-1/2 skeleton-shimmer" />
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-16 bg-[#182030] rounded-xl skeleton-shimmer" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen font-sans antialiased relative transition-colors duration-300 selection:bg-[#10B981]/30 selection:text-[#4edea3] ${
        isDark ? "bg-[#0B0F17] text-[#d4e4fa]" : "bg-[#F8FAFC] text-slate-900"
      }`}
    >
      {/* Background Glow Accents */}
      <div className="fixed top-0 left-1/3 w-[600px] h-[600px] bg-[#10B981]/5 rounded-full blur-[160px] pointer-events-none -z-10" />
      <div className="fixed top-1/2 right-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[160px] pointer-events-none -z-10" />

      {/* Interactive Toast */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 border backdrop-blur-xl px-5 py-3.5 rounded-xl shadow-2xl text-sm font-medium transition-all duration-300 animate-bounce ${
            isDark
              ? "bg-[#111622] border-[#10B981]/40 text-[#4edea3]"
              : "bg-white border-emerald-500/50 text-emerald-700 shadow-emerald-500/10"
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#10B981] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* MODULAR SIDEBAR */}
      <Sidebar
        isDark={isDark}
        mobileSidebarOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        sidebarTab={sidebarTab}
        activeView={activeView}
        onSelectTab={(tab, view) => {
          setSidebarTab(tab);
          if (view) setActiveView(view);
        }}
        onOpenSettings={() => {
          setTempPkrRate(String(usdToPkrRate));
          setTempTaxRate(String(taxWithholdingRate * 100));
          setIsSettingsOpen(true);
        }}
        usdToPkrRate={usdToPkrRate}
        isTaxPayerMode={isTaxPayerMode}
        taxWithholdingRate={taxWithholdingRate}
        isAuthenticated={isAuthenticated}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenLogin={() => {
          setAuthTab("login");
          setIsAuthModalOpen(true);
        }}
      />

      {/* MAIN CONTAINER CONTENT AREA */}
      <div className="lg:ml-[264px] min-h-screen flex flex-col">
        {/* TOP NAVIGATION BAR */}
        <header
          className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-300 ${
            isDark ? "bg-[#0B0F17]/90 border-[rgba(255,255,255,0.08)]" : "bg-white/90 border-slate-200 shadow-sm"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            {/* Left: Mobile Menu Toggle & Search Bar */}
            <div className="flex items-center gap-3 flex-1 max-w-md">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl border text-[#94A3B8] border-[rgba(255,255,255,0.08)]"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="relative w-full">
                <Search className={`w-4 h-4 absolute left-3.5 top-3 ${isDark ? "text-[#94A3B8]" : "text-slate-400"}`} />
                <input
                  type="text"
                  placeholder="Search transactions, entities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-9 pr-4 py-2 rounded-xl text-xs outline-none border transition-all ${
                    isDark
                      ? "bg-[#111622] border-[rgba(255,255,255,0.08)] text-[#d4e4fa] placeholder-[#94A3B8] focus:border-[#10B981]"
                      : "bg-slate-100 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-emerald-500"
                  }`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-2.5 text-[#94A3B8] hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* CURRENCY TOGGLE */}
              <div
                className={`flex items-center border rounded-xl p-0.5 ${
                  isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)]" : "bg-slate-100 border-slate-200"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setCurrency("USD");
                    showToast("Switched currency display to USD ($)");
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                    currency === "USD"
                      ? "bg-[#10B981] text-slate-950 shadow font-extrabold"
                      : isDark
                      ? "text-[#94A3B8] hover:text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>USD</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrency("PKR");
                    showToast(`Switched currency display to PKR (Rs. ${usdToPkrRate}/USD)`);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                    currency === "PKR"
                      ? "bg-[#10B981] text-slate-950 shadow font-extrabold"
                      : isDark
                      ? "text-[#94A3B8] hover:text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>PKR</span>
                </button>
              </div>

              {/* TAX MODE SWITCHER */}
              <button
                type="button"
                onClick={() => {
                  const nextState = !isTaxPayerMode;
                  setIsTaxPayerMode(nextState);
                  showToast(
                    nextState
                      ? `Tax Payer Mode ENABLED (${Math.round(taxWithholdingRate * 100)}% Withholding Tax deducted)`
                      : "Tax Payer Mode DISABLED (Gross income applied)"
                  );
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                  isTaxPayerMode
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/30 shadow"
                    : isDark
                    ? "bg-[#111622] text-[#94A3B8] border-[rgba(255,255,255,0.08)] hover:text-[#d4e4fa]"
                    : "bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900"
                }`}
                title="Toggle Withholding Tax Mode"
              >
                <Percent className={`w-3.5 h-3.5 ${isTaxPayerMode ? "text-amber-400 animate-pulse" : ""}`} />
                <span className="hidden sm:inline">Tax Mode</span>
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                    isTaxPayerMode
                      ? "bg-amber-400 text-slate-950 font-black"
                      : isDark
                      ? "bg-[#182030] text-[#94A3B8]"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {isTaxPayerMode ? `${Math.round(taxWithholdingRate * 100)}% ON` : "OFF"}
                </span>
              </button>

              {/* DARK / LIGHT MODE TOGGLE */}
              <button
                type="button"
                onClick={() => {
                  const nextTheme = isDark ? "light" : "dark";
                  setTheme(nextTheme);
                  showToast(`Switched theme to ${nextTheme.toUpperCase()} mode.`);
                }}
                className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center text-xs font-bold ${
                  isDark
                    ? "bg-[#111622] text-amber-400 border-[rgba(255,255,255,0.08)] hover:bg-[#182030]"
                    : "bg-slate-100 text-indigo-600 border-slate-200 hover:bg-slate-200"
                }`}
                title={`Switch to ${isDark ? "Light" : "Dark"} Mode`}
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
              </button>

              {/* NOTIFICATION BELL */}
              <button
                type="button"
                onClick={() => {
                  if (redFlagTransactions.length > 0) {
                    handleOpenEmailModal(redFlagTransactions[0]);
                  } else {
                    showToast("No overdue red flag alerts. Financial runway safe!");
                  }
                }}
                className={`p-2 rounded-xl border transition-all cursor-pointer relative ${
                  isDark
                    ? "bg-[#111622] text-[#d4e4fa] border-[rgba(255,255,255,0.08)] hover:bg-[#182030]"
                    : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                }`}
                title={`${redFlagTransactions.length} Overdue Red Flag Alerts`}
              >
                <Bell className="w-4 h-4 text-[#94A3B8]" />
                {redFlagTransactions.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F43F5E] text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                    {redFlagTransactions.length}
                  </span>
                )}
              </button>

              {/* SETTINGS MODAL BUTTON */}
              <button
                type="button"
                onClick={() => {
                  setTempPkrRate(String(usdToPkrRate));
                  setTempTaxRate(String(taxWithholdingRate * 100));
                  setIsSettingsOpen(true);
                }}
                className={`p-2 rounded-xl border transition-all cursor-pointer text-xs font-bold ${
                  isDark
                    ? "bg-[#111622] text-indigo-400 border-[rgba(255,255,255,0.08)] hover:bg-[#182030]"
                    : "bg-slate-100 text-indigo-600 border-slate-200 hover:bg-slate-200"
                }`}
                title="System Settings"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* MAIN BODY AREA */}
        <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6 flex-1">
          {/* TAX PAYER MODE ALERT BANNER */}
          {isTaxPayerMode && (
            <div
              className={`border rounded-2xl p-3.5 flex items-center justify-between text-xs backdrop-blur-md ${
                isDark ? "bg-amber-950/30 border-amber-500/30 text-amber-200" : "bg-amber-50 border-amber-300 text-amber-900"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Percent className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <strong className={isDark ? "text-amber-300" : "text-amber-950"}>
                    Tax Payer Mode Active ({Math.round(taxWithholdingRate * 100)}% Retention):
                  </strong>{" "}
                  Deducting {Math.round(taxWithholdingRate * 100)}% tax withholding (
                  {formatCurrency(taxDeductionOnReceived + taxDeductionOnPending)}) from income streams.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsTaxPayerMode(false)}
                className="text-amber-400 hover:text-amber-300 text-[11px] font-semibold underline cursor-pointer shrink-0"
              >
                Disable Tax Mode
              </button>
            </div>
          )}

          {/* OVERDUE RED FLAG ALERT BANNER */}
          {redFlagTransactions.length > 0 && (
            <div
              className={`border rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 backdrop-blur-md shadow-xl ${
                isDark ? "bg-[#111622] border-[#F43F5E]/30" : "bg-rose-50 border-rose-200"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 flex items-center justify-center text-[#ffb4ab] shrink-0">
                  <AlertTriangle className="w-5 h-5 animate-bounce" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-sm font-bold uppercase tracking-wider ${isDark ? "text-[#ffb4ab]" : "text-rose-900"}`}>
                      Red Flag Alert: {redFlagTransactions.length} Overdue Items
                    </h3>
                    <span className="text-[10px] font-black bg-[#F43F5E]/20 text-[#ffb4ab] border border-[#F43F5E]/30 px-2 py-0.5 rounded uppercase">
                      Risk Capital
                    </span>
                  </div>
                  <p className={`text-xs mt-0.5 ${isDark ? "text-[#94A3B8]" : "text-rose-800"}`}>
                    Overdue payments totaling{" "}
                    <span className="font-mono font-bold text-[#ffb4ab]">{formatCurrency(redFlagBlockedAmount)}</span> are past
                    due and excluded from liquid cash.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenEmailModal(redFlagTransactions[0])}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3.5 py-2 rounded-xl text-xs uppercase tracking-wider transition-all shrink-0 cursor-pointer flex items-center gap-1.5 shadow-lg shadow-indigo-500/20"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>AI Reminder</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const firstOverdue = redFlagTransactions[0];
                    if (firstOverdue) handleToggleStatus(firstOverdue.id);
                  }}
                  className="bg-[#F43F5E] hover:bg-rose-600 text-white font-bold px-3.5 py-2 rounded-xl text-xs uppercase tracking-wider transition-all shrink-0 cursor-pointer shadow-lg shadow-[#F43F5E]/20"
                >
                  Settle Invoice
                </button>
              </div>
            </div>
          )}

          {/* VIEW SWITCHER & 4-CARD KPI GRID SECTION */}
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className={`text-lg font-bold flex items-center gap-2 ${isDark ? "text-white" : "text-slate-900"}`}>
                  <Layers className="w-5 h-5 text-[#10B981]" />
                  Financial Engine Overview
                </h2>
                <p className={`text-xs ${isDark ? "text-[#94A3B8]" : "text-slate-500"}`}>
                  Real-time cash flow monitoring, liquid runway reserves, and transaction management.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSimulateNewMonthCycle}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isDark
                      ? "bg-[#111622] text-indigo-300 border-[rgba(255,255,255,0.08)] hover:border-indigo-500/50"
                      : "bg-slate-100 text-indigo-700 border-slate-200 hover:bg-slate-200"
                  }`}
                  title="Simulate start of new month: sets recurring subscriptions to Pending"
                >
                  <Repeat className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Simulate New Month</span>
                </button>

                <div
                  className={`flex items-center border rounded-xl p-0.5 ${
                    isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)]" : "bg-slate-100 border-slate-200"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveView("grid");
                      showToast("Switched to Main Grid View");
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeView === "grid"
                        ? "bg-[#10B981] text-slate-950 shadow font-extrabold"
                        : isDark
                        ? "text-[#94A3B8] hover:text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Grid View</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveView("calendar");
                      showToast("Switched to Interactive Calendar View");
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      activeView === "calendar"
                        ? "bg-[#10B981] text-slate-950 shadow font-extrabold"
                        : isDark
                        ? "text-[#94A3B8] hover:text-white"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <CalendarIcon className="w-3.5 h-3.5" />
                    <span>Calendar View</span>
                  </button>
                </div>
              </div>
            </div>

            {activeView === "grid" && (
              <KPICards
                isDark={isDark}
                liquidCash={liquidCash}
                liquidDays={liquidDays}
                baseCheckingBalance={baseCheckingBalance}
                isTaxPayerMode={isTaxPayerMode}
                taxWithholdingRate={taxWithholdingRate}
                netReceivedIncome={netReceivedIncome}
                totalSettledSpend={totalSettledSpend}
                projectedBuffer={projectedBuffer}
                projectedDays={projectedDays}
                netPendingReceivables={netPendingReceivables}
                dailyBurnRate={dailyBurnRate}
                redFlagTransactions={redFlagTransactions}
                redFlagBlockedAmount={redFlagBlockedAmount}
                formatCurrency={formatCurrency}
                onOpenEmailModal={handleOpenEmailModal}
                quickAddSlot={
                  <QuickAddForm
                    isDark={isDark}
                    currency={currency}
                    usdToPkrRate={usdToPkrRate}
                    onAddTransaction={handleAddTransaction}
                  />
                }
              />
            )}

            {/* INTERACTIVE CALENDAR VIEW */}
            {activeView === "calendar" && (
              <div
                className={`border rounded-2xl p-6 shadow-xl space-y-5 transition-colors ${
                  isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)]" : "bg-white border-slate-200 shadow-slate-200/50"
                }`}
              >
                <div
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4 ${
                    isDark ? "border-[rgba(255,255,255,0.08)]" : "border-slate-200"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="w-5 h-5 text-[#10B981]" />
                      <h2 className={`text-lg font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                        Interactive Cash Flow Calendar ({calendarMonthData.monthName} {calendarMonthData.year})
                      </h2>
                    </div>
                    <p className={`text-xs mt-0.5 ${isDark ? "text-[#94A3B8]" : "text-slate-500"}`}>
                      Day-by-day view of incoming revenue, subscription renewals, paid expenses, and overdue red flags. Click a
                      date to filter the ledger below!
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      className={`p-2 rounded-xl border transition-all cursor-pointer ${
                        isDark
                          ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-[#d4e4fa] hover:bg-slate-800"
                          : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                      }`}
                      title="Previous Month"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCalendarYear(2026);
                        setCalendarMonth(7);
                        setSelectedCalendarDate("2026-08-14");
                        showToast("Jumped to Today (Aug 14, 2026)");
                      }}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        isDark
                          ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-[#4edea3] hover:bg-slate-800"
                          : "bg-slate-100 border-slate-200 text-emerald-700 hover:bg-slate-200"
                      }`}
                    >
                      Today (Aug 14)
                    </button>

                    <button
                      type="button"
                      onClick={handleNextMonth}
                      className={`p-2 rounded-xl border transition-all cursor-pointer ${
                        isDark
                          ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-[#d4e4fa] hover:bg-slate-800"
                          : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
                      }`}
                      title="Next Month"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    {selectedCalendarDate && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCalendarDate(null);
                          showToast("Cleared Date Filter");
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#F43F5E]/10 text-[#ffb4ab] border border-[#F43F5E]/20 text-xs font-bold hover:bg-[#F43F5E]/20 transition-all cursor-pointer flex items-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Clear Date Filter</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className="py-1">
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {calendarMonthData.days.map((dayItem, idx) => {
                    const isSelected = selectedCalendarDate === dayItem.dateStr;
                    const isToday = dayItem.dateStr === todayStr;

                    return (
                      <div
                        key={`day-${idx}-${dayItem.dateStr}`}
                        onClick={() => {
                          setSelectedCalendarDate(isSelected ? null : dayItem.dateStr);
                          if (!isSelected) {
                            showToast(`Filtered transactions for ${dayItem.dateStr}`);
                          } else {
                            showToast("Cleared Date Filter");
                          }
                        }}
                        className={`min-h-[95px] p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between relative group ${
                          isSelected
                            ? "ring-2 ring-[#10B981] border-[#10B981] shadow-lg shadow-[#10B981]/10"
                            : dayItem.isCurrentMonth
                            ? isDark
                              ? "bg-[#182030]/60 border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.12)] hover:bg-[#182030]"
                              : "bg-slate-50 border-slate-200 hover:border-slate-300 hover:bg-slate-100"
                            : isDark
                            ? "bg-[#0B0F17]/40 border-[rgba(255,255,255,0.04)] text-slate-600"
                            : "bg-slate-100/40 border-slate-200 text-slate-400"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-xs font-mono font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                              isToday
                                ? "bg-[#10B981] text-slate-950 font-black shadow"
                                : dayItem.isCurrentMonth
                                ? isDark
                                  ? "text-[#d4e4fa]"
                                  : "text-slate-800"
                                : "text-slate-500"
                            }`}
                          >
                            {dayItem.dayNum}
                          </span>

                          {dayItem.transactions.length > 0 && (
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded font-mono ${
                                isDark ? "bg-[#182030] text-[#d4e4fa]" : "bg-slate-200 text-slate-700"
                              }`}
                            >
                              {dayItem.transactions.length}
                            </span>
                          )}
                        </div>

                        <div className="space-y-1 my-1 overflow-hidden">
                          {dayItem.transactions.slice(0, 2).map((tx) => {
                            const overdue = isOverdue(tx);
                            return (
                              <div
                                key={tx.id}
                                className={`text-[9px] px-1.5 py-0.5 rounded font-semibold truncate flex items-center gap-1 ${
                                  overdue
                                    ? "bg-[#F43F5E]/20 text-[#ffb4ab] border border-[#F43F5E]/30"
                                    : tx.isSubscription
                                    ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                                    : tx.type === "income"
                                    ? "bg-[#10B981]/20 text-[#4edea3] border border-[#10B981]/30"
                                    : isDark
                                    ? "bg-[#182030] text-[#d4e4fa] border border-[rgba(255,255,255,0.08)]"
                                    : "bg-slate-200 text-slate-700 border border-slate-300"
                                }`}
                              >
                                {tx.isSubscription ? (
                                  <Repeat className="w-2.5 h-2.5 shrink-0 text-indigo-400" />
                                ) : overdue ? (
                                  <AlertTriangle className="w-2.5 h-2.5 shrink-0 text-[#ffb4ab]" />
                                ) : tx.type === "income" ? (
                                  <Plus className="w-2.5 h-2.5 shrink-0 text-[#4edea3]" />
                                ) : (
                                  <Minus className="w-2.5 h-2.5 shrink-0 text-[#94A3B8]" />
                                )}
                                <span className="truncate">{tx.description}</span>
                              </div>
                            );
                          })}
                          {dayItem.transactions.length > 2 && (
                            <div className="text-[8px] text-[#94A3B8] text-center font-mono">
                              +{dayItem.transactions.length - 2} more
                            </div>
                          )}
                        </div>

                        <div className="text-[8px] text-[#94A3B8] font-mono text-right">
                          {isSelected ? "Selected" : ""}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* SPLIT VIEW DASHBOARD AREA (2:1 Column Ratio) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <CashFlowChart
              isDark={isDark}
              currency={currency}
              forecastData={forecastData}
              mounted={mounted}
              safetyThresholdUsd={SAFETY_THRESHOLD_USD}
              isTaxPayerMode={isTaxPayerMode}
              taxWithholdingRate={taxWithholdingRate}
              netMonthlyCashflow={netMonthlyCashflow}
              formatCurrency={formatCurrency}
              formatShortCurrency={formatShortCurrency}
            />

            <TransactionLedger
              isDark={isDark}
              currency={currency}
              transactions={transactions}
              displayedLedgerTransactions={displayedLedgerTransactions}
              selectedCalendarDate={selectedCalendarDate}
              searchQuery={searchQuery}
              showAllHistory={showAllHistory}
              isOverdue={isOverdue}
              formatCurrency={formatCurrency}
              onClearCalendarDate={() => setSelectedCalendarDate(null)}
              onClearFilters={() => {
                setSearchQuery("");
                setSelectedCalendarDate(null);
              }}
              onSearchChange={setSearchQuery}
              onExportCSV={handleExportCSV}
              onSetShowAllHistory={setShowAllHistory}
              onToggleStatus={handleToggleStatus}
              onOpenEmailModal={handleOpenEmailModal}
              onDeleteTransaction={handleDeleteTransaction}
            />
          </div>
        </main>
      </div>

      {/* SYSTEM SETTINGS MODAL */}
      <SettingsPanel
        isOpen={isSettingsOpen}
        isDark={isDark}
        tempPkrRate={tempPkrRate}
        tempTaxRate={tempTaxRate}
        onChangePkrRate={setTempPkrRate}
        onChangeTaxRate={setTempTaxRate}
        onResetDefaults={() => {
          setUsdToPkrRate(278);
          setTaxWithholdingRate(0.15);
          setTempPkrRate("278");
          setTempTaxRate("15");
          showToast("Reset settings to default (278 PKR/USD, 15% Tax)");
          setIsSettingsOpen(false);
        }}
        onSaveSettings={() => {
          const pkr = parseFloat(tempPkrRate);
          const tax = parseFloat(tempTaxRate);
          if (isNaN(pkr) || pkr <= 0) {
            showToast("Invalid exchange rate.");
            return;
          }
          if (isNaN(tax) || tax < 0 || tax > 100) {
            showToast("Invalid tax percentage.");
            return;
          }
          setUsdToPkrRate(pkr);
          setTaxWithholdingRate(tax / 100);
          showToast(`Updated settings: Rate ${pkr} PKR/USD, Tax ${tax}%`);
          setIsSettingsOpen(false);
        }}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* AI EMAIL REMINDER MODAL */}
      {emailModalTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fadeIn">
          <div
            className={`border rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col space-y-4 p-6 relative ${
              isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)] text-[#d4e4fa]" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div
              className={`flex items-center justify-between border-b pb-3 ${
                isDark ? "border-[rgba(255,255,255,0.08)]" : "border-slate-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h3 className={`text-sm font-bold uppercase tracking-wider ${isDark ? "text-white" : "text-slate-900"}`}>
                    AI Email Reminder Assistant
                  </h3>
                  <p className="text-[10px] text-[#94A3B8]">Priority Overdue Notice for {emailModalTx.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEmailModalTx(null)}
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  isDark ? "bg-[#182030] hover:bg-slate-800 text-[#94A3B8] hover:text-white" : "bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900"
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div
              className={`border rounded-xl p-3.5 space-y-2 text-xs ${
                isDark ? "bg-[#182030] border-[rgba(255,255,255,0.06)]" : "bg-slate-50 border-slate-200"
              }`}
            >
              <div className="flex justify-between">
                <span className={`font-semibold ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>Recipient Email:</span>
                <span className="font-mono text-[#4edea3] font-bold">
                  {emailModalTx.clientEmail || "billing@client.com"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className={`font-semibold ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>Invoice Amount:</span>
                <span className={`font-mono font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                  {formatCurrency(emailModalTx.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className={`font-semibold ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>Original Due Date:</span>
                <span className="font-mono text-[#ffb4ab]">{emailModalTx.dueDate} (Past Due)</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider">Email Subject Line</label>
              <input
                type="text"
                value={customEmailSubject}
                onChange={(e) => setCustomEmailSubject(e.target.value)}
                className={`w-full border rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-indigo-500 ${
                  isDark ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-white" : "bg-slate-50 border-slate-300 text-slate-900"
                }`}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider">
                AI Tailored Reminder Body
              </label>
              <textarea
                rows={7}
                value={customEmailBody}
                onChange={(e) => setCustomEmailBody(e.target.value)}
                className={`w-full border rounded-xl p-3 text-xs font-mono leading-relaxed focus:outline-none focus:border-indigo-500 ${
                  isDark ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-[#d4e4fa]" : "bg-slate-50 border-slate-300 text-slate-800"
                }`}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              <button
                type="button"
                onClick={handleCopyEmailDraft}
                className={`border font-bold py-2.5 rounded-xl text-[11px] uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  isDark
                    ? "bg-[#182030] hover:bg-slate-800 text-[#d4e4fa] border-[rgba(255,255,255,0.08)]"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
                }`}
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedDraft ? "Copied!" : "Copy Draft"}</span>
              </button>

              <button
                type="button"
                onClick={handleSendOneClickEmail}
                className={`border font-bold py-2.5 rounded-xl text-[11px] uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  isDark
                    ? "bg-[#182030] hover:bg-slate-800 text-indigo-300 border-indigo-500/30"
                    : "bg-slate-100 hover:bg-slate-200 text-indigo-700 border-indigo-300"
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Mailto App</span>
              </button>

              <button
                type="button"
                disabled={sendingDirectEmail}
                onClick={handleSendDirectEmailNow}
                className="bg-gradient-to-r from-indigo-600 to-emerald-600 hover:from-indigo-500 hover:to-emerald-500 text-white font-bold py-2.5 rounded-xl text-[11px] uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-500/20 disabled:opacity-50"
              >
                {sendingDirectEmail ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Send Email Now</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AUTHENTICATION MODAL WRAPPER */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={isAuthenticated ? () => setIsAuthModalOpen(false) : undefined}
        onSuccess={handleAuthSuccess}
        initialTab={authTab}
        initialResetToken={initialResetToken}
        initialEmail={initialEmail}
        isDark={isDark}
      />
    </div>
  );
}
