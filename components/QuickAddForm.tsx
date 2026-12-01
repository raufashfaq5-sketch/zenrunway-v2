"use client";

import React, { useState } from "react";
import { PlusCircle, Repeat, AlertTriangle } from "lucide-react";
import { CurrencyCode, TransactionStatus, TransactionType } from "@/types/financial";
import { sanitizeInput } from "@/lib/sanitizer";

export interface NewTransactionPayload {
  description: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  dueDate: string;
  category: string;
  clientEmail?: string;
  isSubscription: boolean;
}

interface QuickAddFormProps {
  isDark: boolean;
  currency: CurrencyCode;
  usdToPkrRate: number;
  onAddTransaction: (payload: NewTransactionPayload) => void;
}

export default function QuickAddForm({
  isDark,
  currency,
  usdToPkrRate,
  onAddTransaction,
}: QuickAddFormProps) {
  const [formDescription, setFormDescription] = useState<string>("");
  const [formAmount, setFormAmount] = useState<string>("");
  const [formType, setFormType] = useState<TransactionType>("income");
  const [formStatus, setFormStatus] = useState<TransactionStatus>("received");
  const [formDueDate, setFormDueDate] = useState<string>("2026-08-30");
  const [formCategory] = useState<string>("Operations");
  const [formEmail, setFormEmail] = useState<string>("");
  const [formIsSubscription, setFormIsSubscription] = useState<boolean>(false);
  const [formError, setFormError] = useState<string>("");

  const handleTypeChange = (newType: TransactionType) => {
    setFormType(newType);
    if (newType === "spend") {
      setFormStatus("paid");
      setFormEmail("");
    } else {
      setFormStatus("received");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    const cleanDesc = sanitizeInput(formDescription);
    const cleanCategory = sanitizeInput(formCategory);
    const cleanEmail = sanitizeInput(formEmail);

    if (!cleanDesc.trim()) {
      setFormError("Please enter a valid description.");
      return;
    }

    let numAmt = parseFloat(formAmount);
    if (isNaN(numAmt) || numAmt <= 0) {
      setFormError("Please enter a positive numeric dollar amount.");
      return;
    }

    if (formType === "income" && !cleanEmail.trim()) {
      setFormError("Client email is required for incoming payment invoices.");
      return;
    }

    if (cleanEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail.trim())) {
      setFormError("Please enter a valid client email address.");
      return;
    }

    if (currency === "PKR") {
      numAmt = numAmt / usdToPkrRate;
    }

    onAddTransaction({
      description: cleanDesc,
      amount: numAmt,
      type: formType,
      status: formStatus,
      dueDate: formDueDate,
      category: cleanCategory || "Operations",
      clientEmail: cleanEmail.trim() || undefined,
      isSubscription: formIsSubscription,
    });

    setFormDescription("");
    setFormAmount("");
    setFormEmail("");
    setFormIsSubscription(false);
    setFormError("");
  };

  return (
    <div
      className={`border rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-3 relative overflow-hidden ${
        isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)]" : "bg-white border-emerald-500/40 shadow-slate-200/50"
      }`}
    >
      <div className="space-y-2">
        <div
          className={`flex items-center justify-between border-b pb-2 ${
            isDark ? "border-[rgba(255,255,255,0.08)]" : "border-slate-200"
          }`}
        >
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#10B981]/10 border border-[#10B981]/20 flex items-center justify-center text-[#4edea3]">
              <PlusCircle className="w-3.5 h-3.5" />
            </div>
            <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-[#d4e4fa]" : "text-slate-800"}`}>
              Quick Add Action Box
            </span>
          </div>
          <span className="text-[9px] font-bold uppercase bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/20 px-1.5 py-0.5 rounded">
            Inverted
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-2">
          <div>
            <input
              type="text"
              placeholder="Description (e.g. AWS / Figma)"
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              className={`w-full rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:border-[#10B981] border ${
                isDark
                  ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-white placeholder-[#94A3B8]"
                  : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
              }`}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              step="any"
              placeholder={`Amount (${currency === "PKR" ? "Rs" : "$"})`}
              value={formAmount}
              onChange={(e) => setFormAmount(e.target.value)}
              className={`w-full rounded-lg px-2.5 py-1.5 text-xs font-mono focus:outline-none focus:border-[#10B981] border ${
                isDark
                  ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-white placeholder-[#94A3B8]"
                  : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
              }`}
            />

            <select
              value={formType}
              onChange={(e) => handleTypeChange(e.target.value as TransactionType)}
              className={`w-full rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-[#10B981] border cursor-pointer ${
                isDark ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-white" : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
            >
              <option value="income">+ Income (Received)</option>
              <option value="spend">- Spend (Paid)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={formStatus}
              onChange={(e) => setFormStatus(e.target.value as TransactionStatus)}
              className={`w-full rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-[#10B981] border cursor-pointer ${
                isDark ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-white" : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
            >
              {formType === "spend" ? (
                <>
                  <option value="paid">Paid (Settled)</option>
                  <option value="pending">Pending</option>
                </>
              ) : (
                <>
                  <option value="received">Received (Settled)</option>
                  <option value="pending">Pending</option>
                </>
              )}
            </select>

            <input
              type="date"
              value={formDueDate}
              onChange={(e) => setFormDueDate(e.target.value)}
              className={`w-full rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:border-[#10B981] border ${
                isDark ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-white" : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
            />
          </div>

          {/* Client Email input (Income Only) */}
          {formType === "income" && (
            <div>
              <input
                type="email"
                required
                placeholder="Client Email *"
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
                className={`w-full rounded-lg px-2.5 py-1.5 text-xs focus:outline-none border ${
                  !formEmail.trim() && formError ? "border-[#F43F5E]" : "focus:border-[#10B981]"
                } ${
                  isDark
                    ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-white placeholder-[#94A3B8]"
                    : "bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400"
                }`}
              />
            </div>
          )}

          <div className="flex items-center gap-2 pt-0.5">
            <input
              type="checkbox"
              id="isSubscriptionCheck"
              checked={formIsSubscription}
              onChange={(e) => setFormIsSubscription(e.target.checked)}
              className="w-3.5 h-3.5 accent-[#10B981] rounded cursor-pointer"
            />
            <label
              htmlFor="isSubscriptionCheck"
              className={`text-xs font-semibold cursor-pointer flex items-center gap-1 ${
                isDark ? "text-indigo-300" : "text-indigo-700"
              }`}
            >
              <Repeat className="w-3 h-3 text-indigo-400" />
              <span>Monthly Subscription</span>
            </label>
          </div>

          {formError && (
            <p className="text-[10px] text-[#ffb4ab] flex items-center gap-1 font-medium">
              <AlertTriangle className="w-3 h-3 shrink-0" />
              <span>{formError}</span>
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-[#10B981] hover:bg-[#4edea3] text-slate-950 font-extrabold py-2 rounded-lg text-xs uppercase tracking-wider shadow transition-all cursor-pointer flex items-center justify-center gap-1.5 mt-1"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Add Entry</span>
          </button>
        </form>
      </div>
    </div>
  );
}

