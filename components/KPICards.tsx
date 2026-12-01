"use client";

import React from "react";
import {
  Wallet,
  ArrowUpRight,
  TrendingUp,
  AlertCircle,
  ArrowDownRight,
  Mail,
} from "lucide-react";
import { TransactionItem } from "@/types/financial";

interface KPICardsProps {
  isDark: boolean;
  liquidCash: number;
  liquidDays: number;
  baseCheckingBalance: number;
  isTaxPayerMode: boolean;
  taxWithholdingRate: number;
  netReceivedIncome: number;
  totalSettledSpend: number;
  projectedBuffer: number;
  projectedDays: number;
  netPendingReceivables: number;
  dailyBurnRate: number;
  redFlagTransactions: TransactionItem[];
  redFlagBlockedAmount: number;
  formatCurrency: (amountUSD: number) => string;
  onOpenEmailModal: (tx: TransactionItem) => void;
  quickAddSlot: React.ReactNode;
}

export default function KPICards({
  isDark,
  liquidCash,
  liquidDays,
  baseCheckingBalance,
  isTaxPayerMode,
  taxWithholdingRate,
  netReceivedIncome,
  totalSettledSpend,
  projectedBuffer,
  projectedDays,
  netPendingReceivables,
  dailyBurnRate,
  redFlagTransactions,
  redFlagBlockedAmount,
  formatCurrency,
  onOpenEmailModal,
  quickAddSlot,
}: KPICardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* CARD 1: LIQUID BUFFER */}
      <div
        className={`border rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4 transition-all ${
          isDark
            ? "bg-[#111622] border-[rgba(255,255,255,0.08)] hover:border-[#10B981]/30"
            : "bg-white border-slate-200 shadow-slate-200/50 hover:border-slate-300"
        }`}
      >
        <div className="space-y-3">
          <div
            className={`flex items-center justify-between border-b pb-2.5 ${
              isDark ? "border-[rgba(255,255,255,0.08)]" : "border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center text-[#4edea3]">
                <Wallet className="w-3.5 h-3.5" />
              </div>
              <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-[#d4e4fa]" : "text-slate-800"}`}>
                Liquid Buffer
              </span>
            </div>
            <span className="text-xs font-bold font-mono bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/20 px-2 py-0.5 rounded-full flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" />
              +12.4% Safe
            </span>
          </div>

          <div className="space-y-1">
            <span className={`text-[11px] uppercase tracking-wider font-semibold ${isDark ? "text-[#94A3B8]" : "text-slate-500"}`}>
              Settled Liquid Cash
            </span>
            <div className={`text-2xl font-extrabold font-mono tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
              {formatCurrency(liquidCash)}
            </div>
            <p className="text-[11px] font-semibold text-[#4edea3]">{liquidDays} Days Safe Buffer</p>
          </div>

          <div
            className={`border rounded-xl p-3 space-y-1.5 text-xs ${
              isDark ? "bg-[#182030] border-[rgba(255,255,255,0.06)]" : "bg-slate-100 border-slate-200"
            }`}
          >
            <div className={`flex justify-between ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>
              <span>Base Checking:</span>
              <span className={`font-mono ${isDark ? "text-[#d4e4fa]" : "text-slate-800"}`}>
                {formatCurrency(baseCheckingBalance)}
              </span>
            </div>
            <div className={`flex justify-between ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>
              <span>Net Income ({isTaxPayerMode ? `-${Math.round(taxWithholdingRate * 100)}% Tax` : "Gross"}):</span>
              <span className="font-mono text-[#4edea3]">+{formatCurrency(netReceivedIncome)}</span>
            </div>
            <div className={`flex justify-between ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>
              <span>Paid Expenses:</span>
              <span className="font-mono text-[#ffb4ab]">-{formatCurrency(totalSettledSpend)}</span>
            </div>
          </div>
        </div>

        <div className="pt-1">
          <div
            className={`w-full rounded-full h-1.5 overflow-hidden border ${
              isDark ? "bg-[#0B0F17] border-[rgba(255,255,255,0.08)]" : "bg-slate-200 border-slate-300"
            }`}
          >
            <div
              className="bg-[#10B981] h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (liquidDays / 180) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* CARD 2: PROJECTED BUFFER */}
      <div
        className={`border rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4 transition-all ${
          isDark
            ? "bg-[#111622] border-[rgba(255,255,255,0.08)] hover:border-indigo-500/30"
            : "bg-white border-slate-200 shadow-slate-200/50 hover:border-slate-300"
        }`}
      >
        <div className="space-y-3">
          <div
            className={`flex items-center justify-between border-b pb-2.5 ${
              isDark ? "border-[rgba(255,255,255,0.08)]" : "border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
              <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-[#d4e4fa]" : "text-slate-800"}`}>
                Projected Buffer
              </span>
            </div>
            <span className="text-xs font-bold font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" />
              +18.6% Extended
            </span>
          </div>

          <div className="space-y-1">
            <span className={`text-[11px] uppercase tracking-wider font-semibold ${isDark ? "text-[#94A3B8]" : "text-slate-500"}`}>
              Projected Capital
            </span>
            <div className={`text-2xl font-extrabold font-mono tracking-tight ${isDark ? "text-indigo-300" : "text-indigo-600"}`}>
              {formatCurrency(projectedBuffer)}
            </div>
            <p className="text-[11px] font-semibold text-indigo-400">{projectedDays} Days Safe Buffer</p>
          </div>

          <div
            className={`border rounded-xl p-3 space-y-1.5 text-xs ${
              isDark ? "bg-[#182030] border-[rgba(255,255,255,0.06)]" : "bg-slate-100 border-slate-200"
            }`}
          >
            <div className={`flex justify-between ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>
              <span>Liquid Cash:</span>
              <span className="font-mono text-[#4edea3]">{formatCurrency(liquidCash)}</span>
            </div>
            <div className={`flex justify-between ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>
              <span>Net Pending:</span>
              <span className="font-mono text-indigo-400">+{formatCurrency(netPendingReceivables)}</span>
            </div>
            <div className={`flex justify-between ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>
              <span>Extended Days:</span>
              <span className="font-mono text-indigo-400 font-bold">
                +{Math.floor(netPendingReceivables / dailyBurnRate)} Days
              </span>
            </div>
          </div>
        </div>

        <div className="pt-1">
          <div
            className={`w-full rounded-full h-1.5 overflow-hidden border ${
              isDark ? "bg-[#0B0F17] border-[rgba(255,255,255,0.08)]" : "bg-slate-200 border-slate-300"
            }`}
          >
            <div
              className="bg-indigo-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, (projectedDays / 240) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* CARD 3: RED FLAGS AUDIT */}
      <div
        className={`border rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4 transition-all ${
          isDark
            ? "bg-[#111622] border-[rgba(255,255,255,0.08)] hover:border-[#F43F5E]/30"
            : "bg-white border-slate-200 shadow-slate-200/50 hover:border-slate-300"
        }`}
      >
        <div className="space-y-3">
          <div
            className={`flex items-center justify-between border-b pb-2.5 ${
              isDark ? "border-[rgba(255,255,255,0.08)]" : "border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#F43F5E]/10 border border-[#F43F5E]/20 flex items-center justify-center text-[#ffb4ab]">
                <AlertCircle className="w-3.5 h-3.5" />
              </div>
              <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-[#d4e4fa]" : "text-slate-800"}`}>
                Red Flags Audit
              </span>
            </div>
            <span
              className={`text-xs font-bold font-mono px-2 py-0.5 rounded-full flex items-center gap-1 ${
                redFlagTransactions.length > 0
                  ? "bg-[#F43F5E]/10 text-[#ffb4ab] border border-[#F43F5E]/20"
                  : "bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/20"
              }`}
            >
              <ArrowDownRight className="w-3 h-3" />
              {redFlagTransactions.length} Overdue
            </span>
          </div>

          <div className="space-y-1">
            <span className={`text-[11px] uppercase tracking-wider font-semibold ${isDark ? "text-[#94A3B8]" : "text-slate-500"}`}>
              Blocked Risk Capital
            </span>
            <div className="text-2xl font-extrabold font-mono text-[#ffb4ab] tracking-tight">
              {formatCurrency(redFlagBlockedAmount)}
            </div>
            <p className="text-[11px] font-semibold text-[#ffb4ab]">Excluded from Liquid Cash</p>
          </div>

          <div
            className={`border rounded-xl p-3 space-y-1.5 text-xs ${
              isDark ? "bg-[#182030] border-[rgba(255,255,255,0.06)]" : "bg-slate-100 border-slate-200"
            }`}
          >
            <div className={`flex justify-between ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>
              <span>Overdue Items:</span>
              <span className="font-mono text-[#ffb4ab] font-bold">{redFlagTransactions.length} Items</span>
            </div>
            <div className={`flex justify-between ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>
              <span>AI Reminders:</span>
              <span className="font-semibold text-indigo-400">Ready to Send</span>
            </div>
          </div>
        </div>

        <div className="pt-1">
          {redFlagTransactions.length > 0 ? (
            <button
              type="button"
              onClick={() => onOpenEmailModal(redFlagTransactions[0])}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-1.5 rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Send AI Reminder</span>
            </button>
          ) : (
            <div className="text-[10px] text-center text-[#10B981] font-mono">No active payment risks</div>
          )}
        </div>
      </div>

      {/* CARD 4: QUICK ADD ACTION BOX */}
      {quickAddSlot}
    </div>
  );
}

