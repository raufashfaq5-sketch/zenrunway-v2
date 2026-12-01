"use client";

import React from "react";
import { Settings, X } from "lucide-react";

interface SettingsPanelProps {
  isOpen: boolean;
  isDark: boolean;
  tempPkrRate: string;
  tempTaxRate: string;
  onChangePkrRate: (val: string) => void;
  onChangeTaxRate: (val: string) => void;
  onResetDefaults: () => void;
  onSaveSettings: () => void;
  onClose: () => void;
}

export default function SettingsPanel({
  isOpen,
  isDark,
  tempPkrRate,
  tempTaxRate,
  onChangePkrRate,
  onChangeTaxRate,
  onResetDefaults,
  onSaveSettings,
  onClose,
}: SettingsPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fadeIn">
      <div
        className={`border rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col space-y-4 p-6 relative ${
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
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className={`text-sm font-bold uppercase tracking-wider ${isDark ? "text-white" : "text-slate-900"}`}>
                System Financial Settings
              </h3>
              <p className="text-[10px] text-[#94A3B8]">Configure Dynamic Exchange &amp; Tax Withholding Rates</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
              isDark ? "bg-[#182030] hover:bg-slate-800 text-[#94A3B8] hover:text-white" : "bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900"
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider mb-1">
              PKR Exchange Rate ($1 USD = X PKR)
            </label>
            <input
              type="number"
              step="any"
              value={tempPkrRate}
              onChange={(e) => onChangePkrRate(e.target.value)}
              className={`w-full border rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-indigo-500 ${
                isDark ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-white" : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
              placeholder="e.g. 278"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[#94A3B8] uppercase tracking-wider mb-1">
              Withholding Tax Retention Rate (%)
            </label>
            <input
              type="number"
              step="any"
              value={tempTaxRate}
              onChange={(e) => onChangeTaxRate(e.target.value)}
              className={`w-full border rounded-xl px-3 py-2 text-xs font-mono focus:outline-none focus:border-indigo-500 ${
                isDark ? "bg-[#182030] border-[rgba(255,255,255,0.08)] text-white" : "bg-slate-50 border-slate-300 text-slate-900"
              }`}
              placeholder="e.g. 15"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={onResetDefaults}
            className={`border font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer ${
              isDark
                ? "bg-[#182030] hover:bg-slate-800 text-[#d4e4fa] border-[rgba(255,255,255,0.08)]"
                : "bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300"
            }`}
          >
            Reset Defaults
          </button>

          <button
            type="button"
            onClick={onSaveSettings}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}

