"use client";

import React from "react";
import {
  Receipt,
  Download,
  FolderOpen,
  SearchX,
  X,
  Repeat,
  Check,
  AlertTriangle,
  Clock,
  Mail,
  Trash2,
  ArrowUpRight,
  Search,
  Plus,
  Minus,
} from "lucide-react";
import { CurrencyCode, TransactionItem } from "@/types/financial";

interface TransactionLedgerProps {
  isDark: boolean;
  currency: CurrencyCode;
  transactions: TransactionItem[];
  displayedLedgerTransactions: TransactionItem[];
  selectedCalendarDate: string | null;
  searchQuery: string;
  showAllHistory: boolean;
  isOverdue: (tx: TransactionItem) => boolean;
  formatCurrency: (amountUSD: number) => string;
  onClearCalendarDate: () => void;
  onClearFilters: () => void;
  onSearchChange: (q: string) => void;
  onExportCSV: (items: TransactionItem[]) => void;
  onSetShowAllHistory: (open: boolean) => void;
  onToggleStatus: (id: string) => void;
  onOpenEmailModal: (tx: TransactionItem) => void;
  onDeleteTransaction: (id: string, description: string) => void;
}

export default function TransactionLedger({
  isDark,
  currency,
  transactions,
  displayedLedgerTransactions,
  selectedCalendarDate,
  searchQuery,
  showAllHistory,
  isOverdue,
  formatCurrency,
  onClearCalendarDate,
  onClearFilters,
  onSearchChange,
  onExportCSV,
  onSetShowAllHistory,
  onToggleStatus,
  onOpenEmailModal,
  onDeleteTransaction,
}: TransactionLedgerProps) {
  return (
    <>
      {/* RECENT TRANSACTIONS SIDE PANEL */}
      <section
        className={`border rounded-2xl p-5 shadow-xl space-y-4 transition-colors flex flex-col justify-between ${
          isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)]" : "bg-white border-slate-200 shadow-slate-200/50"
        }`}
      >
        <div className="space-y-4">
          <div
            className={`flex items-center justify-between border-b pb-3 ${
              isDark ? "border-[rgba(255,255,255,0.08)]" : "border-slate-200"
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#10B981]" />
                <h3 className={`text-base font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                  Recent Transactions
                </h3>
              </div>
              <p className={`text-[11px] ${isDark ? "text-[#94A3B8]" : "text-slate-500"}`}>
                Live ledger in <strong className={isDark ? "text-white" : "text-slate-900"}>{currency}</strong> (
                {displayedLedgerTransactions.length} entries)
              </p>
            </div>

            <div className="flex items-center gap-2">
              {selectedCalendarDate && (
                <button
                  type="button"
                  onClick={onClearCalendarDate}
                  className="text-[10px] text-[#4edea3] underline cursor-pointer mr-1"
                >
                  Clear Date
                </button>
              )}
              <button
                type="button"
                onClick={() => onExportCSV(displayedLedgerTransactions)}
                className="btn-press px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 hover:bg-indigo-500/20 transition-all cursor-pointer flex items-center gap-1 shadow-sm"
                title="Export Transactions to CSV File"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => onSetShowAllHistory(true)}
                className="btn-press px-2.5 py-1 rounded-lg text-xs font-bold bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/20 hover:bg-[#10B981]/20 transition-all cursor-pointer flex items-center gap-1 shadow-sm"
                title="Open All Historical Transactions Ledger"
              >
                <Receipt className="w-3.5 h-3.5" />
                <span>All History</span>
              </button>
            </div>
          </div>

          <div className="overflow-y-auto max-h-[380px] pr-1 space-y-2">
            {displayedLedgerTransactions.length === 0 ? (
              transactions.length === 0 ? (
                <div
                  className={`p-8 rounded-2xl border text-center space-y-3 ${
                    isDark
                      ? "bg-[#182030]/40 border-[rgba(255,255,255,0.06)] text-[#d4e4fa]"
                      : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center mx-auto text-[#4edea3] shadow-lg shadow-[#10B981]/10">
                    <FolderOpen className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs uppercase tracking-wider">No Financial Transactions</h4>
                    <p className={`text-[11px] ${isDark ? "text-[#94A3B8]" : "text-slate-500"}`}>
                      Your transaction ledger is currently empty. Add an entry using the Quick Add form to begin tracking.
                    </p>
                  </div>
                </div>
              ) : (
                <div
                  className={`p-8 rounded-2xl border text-center space-y-3 ${
                    isDark ? "bg-[#182030]/40 border-[rgba(255,255,255,0.06)]" : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-400">
                    <SearchX className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-xs uppercase tracking-wider">No Matching Records</h4>
                    <p className={`text-[11px] ${isDark ? "text-[#94A3B8]" : "text-slate-500"}`}>
                      No entries found matching criteria.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onClearFilters}
                    className="btn-press px-3 py-1 rounded-xl bg-[#182030] hover:bg-slate-800 text-[#4edea3] border border-[rgba(255,255,255,0.1)] text-[11px] font-bold transition-all cursor-pointer inline-flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    <span>Clear Filters</span>
                  </button>
                </div>
              )
            ) : (
              displayedLedgerTransactions.slice(0, 5).map((item) => {
                const overdueFlag = isOverdue(item);
                const isCompleted = item.status === "paid" || item.status === "received";

                return (
                  <div
                    key={item.id}
                    className={`p-3 rounded-xl border transition-all space-y-2 ${
                      isDark
                        ? "bg-[#182030]/50 border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.12)]"
                        : "bg-slate-50 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="overflow-hidden">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-semibold text-xs truncate ${isDark ? "text-white" : "text-slate-900"}`}>
                            {item.description}
                          </span>
                          {item.isSubscription && (
                            <span className="inline-flex items-center gap-0.5 text-[8px] font-bold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1 py-0.2 rounded shrink-0">
                              <Repeat className="w-2 h-2" />
                              Sub
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-[#94A3B8] mt-0.5 font-mono">
                          <span>{item.category}</span>
                          <span>•</span>
                          <span>{item.dueDate}</span>
                        </div>
                      </div>

                      <div
                        className={`text-xs font-mono font-bold shrink-0 ${
                          item.type === "income" ? "text-[#4edea3]" : "text-[#ffb4ab]"
                        }`}
                      >
                        {item.type === "income" ? "+" : "-"}
                        {formatCurrency(item.amount)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-[rgba(255,255,255,0.04)] text-[10px]">
                      <div>
                        {isCompleted ? (
                          <span
                            onClick={() => onToggleStatus(item.id)}
                            className="bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/20 px-2 py-0.5 rounded-full font-bold uppercase cursor-pointer inline-flex items-center gap-1"
                          >
                            <Check className="w-2.5 h-2.5" />
                            {item.type === "spend" ? "Paid" : "Received"}
                          </span>
                        ) : overdueFlag ? (
                          <span
                            onClick={() => onToggleStatus(item.id)}
                            className="bg-[#F43F5E]/10 text-[#ffb4ab] border border-[#F43F5E]/20 px-2 py-0.5 rounded-full font-black uppercase cursor-pointer inline-flex items-center gap-1 animate-pulse"
                          >
                            <AlertTriangle className="w-2.5 h-2.5" />
                            Overdue Flag
                          </span>
                        ) : (
                          <span
                            onClick={() => onToggleStatus(item.id)}
                            className="bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full font-bold uppercase cursor-pointer inline-flex items-center gap-1"
                          >
                            <Clock className="w-2.5 h-2.5" />
                            Pending
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {overdueFlag && (
                          <button
                            type="button"
                            onClick={() => onOpenEmailModal(item)}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1"
                            title="AI Email Reminder"
                          >
                            <Mail className="w-2.5 h-2.5" />
                            <span>AI Email</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(item.id, item.description)}
                          className="text-[#94A3B8] hover:text-[#ffb4ab] p-1 rounded transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div
          className={`text-[11px] pt-3 border-t flex items-center justify-between ${
            isDark ? "border-[rgba(255,255,255,0.06)] text-[#94A3B8]" : "border-slate-200 text-slate-500"
          }`}
        >
          <span className="text-[10px]">
            Showing {Math.min(5, displayedLedgerTransactions.length)} of {displayedLedgerTransactions.length} recent entries
          </span>
          <button
            type="button"
            onClick={() => onSetShowAllHistory(true)}
            className="font-bold text-[#4edea3] hover:underline cursor-pointer flex items-center gap-1 text-[11px]"
          >
            <span>View All History</span>
            <ArrowUpRight className="w-3 h-3 text-[#10B981]" />
          </button>
        </div>
      </section>

      {/* ALL HISTORY FULL TRANSACTION LEDGER MODAL OVERLAY */}
      {showAllHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 sm:p-6 animate-fadeIn">
          <div
            className={`border rounded-2xl w-full max-w-4xl max-h-[90vh] shadow-2xl overflow-hidden flex flex-col relative ${
              isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)] text-[#d4e4fa]" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div
              className={`p-5 border-b flex items-center justify-between shrink-0 ${
                isDark ? "border-[rgba(255,255,255,0.08)] bg-[#0B0F17]/60" : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center text-[#4edea3]">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-base font-bold uppercase tracking-wider ${isDark ? "text-white" : "text-slate-900"}`}>
                      All Transaction History &amp; Ledger
                    </h3>
                    <span className="text-[10px] font-bold uppercase bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/20 px-2 py-0.5 rounded-full font-mono">
                      {displayedLedgerTransactions.length} Total Entries
                    </span>
                  </div>
                  <p className="text-xs text-[#94A3B8] mt-0.5">
                    Complete historical record of settled income, expenses, pending payments, and overdue red flags.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSetShowAllHistory(false)}
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                  isDark ? "bg-[#182030] hover:bg-slate-800 text-[#94A3B8] hover:text-white" : "bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900"
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className={`p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 ${
                isDark ? "border-[rgba(255,255,255,0.06)] bg-[#182030]/40" : "border-slate-100 bg-slate-50/50"
              }`}
            >
              <div className="relative flex-1 max-w-md">
                <Search className={`w-4 h-4 absolute left-3 top-2.5 ${isDark ? "text-[#94A3B8]" : "text-slate-400"}`} />
                <input
                  type="text"
                  placeholder="Filter history by description, email, category..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className={`w-full pl-9 pr-8 py-1.5 text-xs rounded-xl border outline-none ${
                    isDark ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-white placeholder-[#94A3B8]" : "bg-white border-slate-300 text-slate-900"
                  }`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    className="absolute right-2.5 top-2 text-[#94A3B8] hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => onExportCSV(displayedLedgerTransactions)}
                  className="btn-press px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                  title="Export Transactions to CSV File"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                {selectedCalendarDate && (
                  <button
                    type="button"
                    onClick={onClearCalendarDate}
                    className="px-2.5 py-1 rounded-lg bg-[#F43F5E]/10 text-[#ffb4ab] border border-[#F43F5E]/20 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span>Date: {selectedCalendarDate}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
                <span className="text-[#94A3B8] text-[11px]">
                  Display Currency: <strong className={isDark ? "text-white" : "text-slate-900"}>{currency}</strong>
                </span>
              </div>
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className={`border-b font-semibold uppercase text-[10px] tracking-wider sticky top-0 ${
                      isDark ? "border-[rgba(255,255,255,0.08)] bg-[#111622] text-[#94A3B8]" : "border-slate-200 bg-white text-slate-500"
                    }`}
                  >
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3">Description &amp; Entity Email</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Due Date</th>
                    <th className="py-3 px-3">Amount ({currency})</th>
                    <th className="py-3 px-3 text-center">Interactive Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? "divide-[rgba(255,255,255,0.06)]" : "divide-slate-200"}`}>
                  {displayedLedgerTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-[#94A3B8] text-xs">
                        {searchQuery ? `No historical transactions found for "${searchQuery}".` : "No transactions recorded yet."}
                      </td>
                    </tr>
                  ) : (
                    displayedLedgerTransactions.map((item) => {
                      const overdueFlag = isOverdue(item);
                      const isCompleted = item.status === "paid" || item.status === "received";

                      return (
                        <tr key={`modal-${item.id}`} className={`transition-colors ${isDark ? "hover:bg-[#182030]/60" : "hover:bg-slate-50"}`}>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1 font-bold text-[10px] uppercase px-2 py-0.5 rounded ${
                                item.type === "income"
                                  ? "bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/20"
                                  : "bg-[#F43F5E]/10 text-[#ffb4ab] border border-[#F43F5E]/20"
                              }`}
                            >
                              {item.type === "income" ? <Plus className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                              {item.type}
                            </span>
                          </td>

                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2">
                              <span className={`font-semibold ${isDark ? "text-white" : "text-slate-900"}`}>
                                {item.description}
                              </span>
                              {item.isSubscription && (
                                <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.5 rounded">
                                  <Repeat className="w-2.5 h-2.5" />
                                  Sub
                                </span>
                              )}
                            </div>
                            {item.clientEmail && <div className="text-[10px] text-[#94A3B8] font-mono mt-0.5">{item.clientEmail}</div>}
                          </td>

                          <td className={`py-3 px-3 font-mono ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>{item.category}</td>

                          <td className={`py-3 px-3 font-mono ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>{item.dueDate}</td>

                          <td className={`py-3 px-3 font-mono font-bold ${item.type === "income" ? "text-[#4edea3]" : "text-[#ffb4ab]"}`}>
                            {item.type === "income" ? "+" : "-"}
                            {formatCurrency(item.amount)}
                          </td>

                          <td className="py-3 px-3 text-center">
                            {isCompleted ? (
                              <button
                                type="button"
                                onClick={() => onToggleStatus(item.id)}
                                className="bg-[#10B981]/10 hover:bg-[#10B981]/20 text-[#4edea3] border border-[#10B981]/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1.5"
                                title="Click to toggle status"
                              >
                                <Check className="w-3 h-3" />
                                <span>{item.type === "spend" ? "Paid (Settled)" : "Received (Settled)"}</span>
                              </button>
                            ) : overdueFlag ? (
                              <button
                                type="button"
                                onClick={() => onToggleStatus(item.id)}
                                className="bg-[#F43F5E]/20 hover:bg-[#F43F5E]/30 text-[#ffb4ab] border border-[#F43F5E]/40 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1.5 animate-pulse"
                                title="Click to settle Red Flag"
                              >
                                <AlertTriangle className="w-3 h-3 text-[#ffb4ab]" />
                                <span>Overdue Flag — Settle</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onToggleStatus(item.id)}
                                className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer inline-flex items-center gap-1.5"
                                title="Click to toggle status"
                              >
                                <Clock className="w-3 h-3 text-amber-400" />
                                <span>Pending — Settle</span>
                              </button>
                            )}
                          </td>

                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {overdueFlag && (
                                <button
                                  type="button"
                                  onClick={() => onOpenEmailModal(item)}
                                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 shadow"
                                  title="Generate & Send AI Reminder Email"
                                >
                                  <Mail className="w-3 h-3" />
                                  <span>AI Email</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onDeleteTransaction(item.id, item.description)}
                                className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                  isDark
                                    ? "bg-[#182030] hover:bg-rose-500/20 text-[#94A3B8] hover:text-[#ffb4ab] border-[rgba(255,255,255,0.08)]"
                                    : "bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 border-slate-200"
                                }`}
                                title="Delete transaction"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div
              className={`p-4 border-t flex items-center justify-between shrink-0 ${
                isDark ? "border-[rgba(255,255,255,0.08)] bg-[#0B0F17]/60" : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="text-xs text-[#94A3B8]">
                Showing full historical record ({displayedLedgerTransactions.length} entries)
              </div>
              <button
                type="button"
                onClick={() => onSetShowAllHistory(false)}
                className="bg-[#10B981] hover:bg-[#4edea3] text-slate-950 font-bold px-5 py-2 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-[#10B981]/20"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

