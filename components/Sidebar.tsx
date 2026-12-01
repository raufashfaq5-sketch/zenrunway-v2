"use client";

import React from "react";
import {
  Wallet,
  X,
  LayoutGrid,
  Activity,
  Receipt,
  Calendar as CalendarIcon,
  Settings,
  Globe,
  Percent,
  LogOut,
  User,
} from "lucide-react";
import { DashboardView } from "@/types/financial";

interface SidebarProps {
  isDark: boolean;
  mobileSidebarOpen: boolean;
  onCloseMobile: () => void;
  sidebarTab: string;
  activeView: DashboardView;
  onSelectTab: (tab: string, view?: DashboardView) => void;
  onOpenSettings: () => void;
  usdToPkrRate: number;
  isTaxPayerMode: boolean;
  taxWithholdingRate: number;
  isAuthenticated: boolean;
  currentUser: { id: string; email: string } | null;
  onLogout: () => void;
  onOpenLogin: () => void;
}

export default function Sidebar({
  isDark,
  mobileSidebarOpen,
  onCloseMobile,
  sidebarTab,
  activeView,
  onSelectTab,
  onOpenSettings,
  usdToPkrRate,
  isTaxPayerMode,
  taxWithholdingRate,
  isAuthenticated,
  currentUser,
  onLogout,
  onOpenLogin,
}: SidebarProps) {
  return (
    <>
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-[264px] flex flex-col justify-between border-r transition-transform duration-300 ${
          isDark ? "bg-[#0B0F17] border-[rgba(255,255,255,0.08)]" : "bg-white border-slate-200"
        } ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Sidebar Brand Header */}
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#10B981] to-teal-400 flex items-center justify-center shadow-lg shadow-[#10B981]/20">
                <Wallet className="w-5 h-5 text-slate-950 font-bold" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h1 className={`text-xl font-bold tracking-tight font-mono ${isDark ? "text-white" : "text-slate-900"}`}>
                    Zen<span className="text-[#10B981]">Runway</span>
                  </h1>
                </div>
                <p className={`text-[11px] font-medium ${isDark ? "text-[#94A3B8]" : "text-slate-500"}`}>
                  Enterprise Financial Engine
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-lg text-[#94A3B8] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5 pt-2">
            <button
              type="button"
              onClick={() => {
                onSelectTab("dashboard", "grid");
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sidebarTab === "dashboard" && activeView === "grid"
                  ? isDark
                    ? "bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/30 shadow-lg shadow-[#10B981]/10"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : isDark
                  ? "text-[#94A3B8] hover:bg-[#111622] hover:text-[#d4e4fa]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="w-4 h-4 text-[#10B981]" />
              <span>Financial Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab("analytics", "grid");
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sidebarTab === "analytics"
                  ? isDark
                    ? "bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/30"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : isDark
                  ? "text-[#94A3B8] hover:bg-[#111622] hover:text-[#d4e4fa]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Activity className="w-4 h-4 text-indigo-400" />
              <span>Wealth &amp; Forecast</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab("transactions", "grid");
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                sidebarTab === "transactions"
                  ? isDark
                    ? "bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/30"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : isDark
                  ? "text-[#94A3B8] hover:bg-[#111622] hover:text-[#d4e4fa]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Receipt className="w-4 h-4 text-teal-400" />
              <span>Invoice Ledger</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectTab("calendar", "calendar");
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeView === "calendar"
                  ? isDark
                    ? "bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/30 shadow-lg shadow-[#10B981]/10"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : isDark
                  ? "text-[#94A3B8] hover:bg-[#111622] hover:text-[#d4e4fa]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <CalendarIcon className="w-4 h-4 text-amber-400" />
              <span>Calendar Audit</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenSettings();
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                isDark
                  ? "text-[#94A3B8] hover:bg-[#111622] hover:text-[#d4e4fa]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Settings className="w-4 h-4 text-slate-400" />
              <span>System Settings</span>
            </button>
          </nav>

          {/* Quick System Indicators */}
          <div
            className={`p-3 rounded-xl border text-[11px] space-y-2 ${
              isDark ? "bg-[#111622] border-[rgba(255,255,255,0.08)]" : "bg-slate-50 border-slate-200"
            }`}
          >
            <div className="flex items-center justify-between text-[#94A3B8]">
              <span className="flex items-center gap-1">
                <Globe className="w-3 h-3 text-[#10B981]" />
                Live FX Rate:
              </span>
              <span className={`font-mono font-bold ${isDark ? "text-[#d4e4fa]" : "text-slate-800"}`}>
                {usdToPkrRate} PKR/$
              </span>
            </div>
            <div className="flex items-center justify-between text-[#94A3B8]">
              <span className="flex items-center gap-1">
                <Percent className="w-3 h-3 text-amber-400" />
                Tax Mode:
              </span>
              <span className={`font-mono font-bold ${isTaxPayerMode ? "text-amber-400" : "text-[#94A3B8]"}`}>
                {isTaxPayerMode ? `${Math.round(taxWithholdingRate * 100)}% Active` : "Disabled"}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom User Summary Card */}
        <div
          className={`p-4 border-t ${
            isDark ? "border-[rgba(255,255,255,0.08)] bg-[#111622]/50" : "border-slate-200 bg-slate-50"
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#10B981] to-indigo-600 flex items-center justify-center font-bold text-slate-950 text-xs shrink-0">
                {currentUser?.email ? currentUser.email.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="overflow-hidden">
                <div className={`text-xs font-bold truncate ${isDark ? "text-white" : "text-slate-900"}`}>
                  {currentUser?.email || "Not signed in"}
                </div>
                <div className="flex items-center gap-1 text-[10px] text-[#10B981] font-mono">
                  <span className={`w-1.5 h-1.5 rounded-full ${isAuthenticated ? "bg-[#10B981] animate-pulse" : "bg-amber-400"}`} />
                  <span>{isAuthenticated ? "Authenticated" : "Sign In Required"}</span>
                </div>
              </div>
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={onLogout}
                className={`p-2 rounded-lg border transition-colors ${
                  isDark
                    ? "bg-[#182030] hover:bg-rose-500/20 text-rose-400 border-[rgba(255,255,255,0.08)]"
                    : "bg-slate-100 hover:bg-rose-100 text-rose-600 border-slate-200"
                }`}
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="bg-[#10B981] hover:bg-[#4edea3] text-slate-950 p-2 rounded-lg transition-colors shadow"
                title="Sign In"
              >
                <User className="w-3.5 h-3.5 font-bold" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile sidebar */}
      {mobileSidebarOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-xs"
        />
      )}
    </>
  );
}

