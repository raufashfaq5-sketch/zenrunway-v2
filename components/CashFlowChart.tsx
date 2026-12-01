"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { Activity } from "lucide-react";
import { CurrencyCode, ForecastMonthData } from "@/types/financial";

interface CashFlowChartProps {
  isDark: boolean;
  currency: CurrencyCode;
  forecastData: ForecastMonthData[];
  mounted: boolean;
  safetyThresholdUsd: number;
  isTaxPayerMode: boolean;
  taxWithholdingRate: number;
  netMonthlyCashflow: number;
  formatCurrency: (amountUSD: number) => string;
  formatShortCurrency: (amountUSD: number) => string;
}

export default function CashFlowChart({
  isDark,
  currency,
  forecastData,
  mounted,
  safetyThresholdUsd,
  isTaxPayerMode,
  taxWithholdingRate,
  netMonthlyCashflow,
  formatCurrency,
  formatShortCurrency,
}: CashFlowChartProps) {
  const renderTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data: ForecastMonthData = payload[0].payload;
      return (
        <div
          className={`backdrop-blur-xl p-4 rounded-xl shadow-2xl space-y-2.5 min-w-[240px] border ${
            isDark
              ? "bg-[#111622] border-[rgba(255,255,255,0.08)] text-[#d4e4fa]"
              : "bg-white border-slate-200 text-slate-900"
          }`}
        >
          <div
            className={`flex items-center justify-between border-b pb-2 ${
              isDark ? "border-[rgba(255,255,255,0.08)]" : "border-slate-200"
            }`}
          >
            <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? "text-[#94A3B8]" : "text-slate-600"}`}>
              {label} Forecast ({currency})
            </span>
            <span
              className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                data.isSafe
                  ? "bg-[#10B981]/10 text-[#4edea3] border border-[#10B981]/20"
                  : "bg-[#F43F5E]/10 text-[#ffb4ab] border border-[#F43F5E]/20"
              }`}
            >
              {data.isSafe ? "Safe Cash Zone" : "Danger Zone"}
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between items-baseline">
              <span className={isDark ? "text-[#94A3B8]" : "text-slate-600"}>Ending Balance:</span>
              <span className={`text-sm font-mono font-bold ${data.isSafe ? "text-[#4edea3]" : "text-[#ffb4ab]"}`}>
                {formatCurrency(data.balance)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className={isDark ? "text-[#94A3B8]" : "text-slate-600"}>Runway Coverage:</span>
              <span className={`font-mono font-semibold ${isDark ? "text-[#d4e4fa]" : "text-slate-800"}`}>
                {data.daysRemaining} Days
              </span>
            </div>

            {isTaxPayerMode && (
              <div className="flex justify-between items-center text-[11px] text-amber-400">
                <span>Tax Mode ({Math.round(taxWithholdingRate * 100)}% Withholding):</span>
                <span>Active</span>
              </div>
            )}
          </div>

          <div
            className={`pt-2 border-t text-[10px] flex justify-between ${
              isDark ? "border-[rgba(255,255,255,0.08)] text-[#94A3B8]" : "border-slate-200 text-slate-500"
            }`}
          >
            <span>Monthly Net Flow:</span>
            <span className="text-[#4edea3] font-mono">+{formatCurrency(netMonthlyCashflow)}/mo</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section
      className={`lg:col-span-2 border rounded-2xl p-6 shadow-xl space-y-5 transition-colors ${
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
            <Activity className="w-5 h-5 text-[#10B981]" />
            <h2 className={`text-lg font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
              Wealth Growth &amp; 6-Month Forecast ({currency})
            </h2>
          </div>
          <p className={`text-xs mt-1 ${isDark ? "text-[#94A3B8]" : "text-slate-500"}`}>
            Visualizing trajectory with smooth emerald curve and subtle gradient fill.{" "}
            <span className="text-[#4edea3] font-semibold">Safe Cash (≥ $30k)</span> vs{" "}
            <span className="text-[#ffb4ab] font-semibold">Danger Zone</span>.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold">
          <div
            className={`flex items-center gap-2 border px-3 py-1.5 rounded-lg ${
              isDark ? "bg-[#182030] border-[rgba(255,255,255,0.06)] text-[#d4e4fa]" : "bg-slate-100 border-slate-200 text-slate-700"
            }`}
          >
            <span className="w-3 h-3 rounded-full bg-[#10B981]" />
            <span>Safe (≥ {formatShortCurrency(safetyThresholdUsd)})</span>
          </div>
          <div
            className={`flex items-center gap-2 border px-3 py-1.5 rounded-lg ${
              isDark ? "bg-[#182030] border-[rgba(255,255,255,0.06)] text-[#d4e4fa]" : "bg-slate-100 border-slate-200 text-slate-700"
            }`}
          >
            <span className="w-3 h-3 rounded-full bg-[#F43F5E]" />
            <span>Danger</span>
          </div>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="w-full h-[360px] pt-2">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecastData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
              <defs>
                <linearGradient id="emeraldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke={isDark ? "rgba(255,255,255,0.05)" : "#E2E8F0"}
                vertical={false}
              />
              <XAxis
                dataKey="month"
                stroke={isDark ? "#94A3B8" : "#64748B"}
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: isDark ? "rgba(255,255,255,0.1)" : "#CBD5E1" }}
              />
              <YAxis
                stroke={isDark ? "#94A3B8" : "#64748B"}
                fontSize={12}
                tickLine={false}
                axisLine={{ stroke: isDark ? "rgba(255,255,255,0.1)" : "#CBD5E1" }}
                tickFormatter={(val) => formatShortCurrency(val)}
              />
              <Tooltip content={renderTooltip} cursor={{ stroke: "rgba(255,255,255,0.1)", strokeWidth: 1 }} />

              <ReferenceLine
                y={safetyThresholdUsd}
                stroke="#F59E0B"
                strokeDasharray="4 4"
                label={{
                  value: `Safety Threshold (${formatShortCurrency(safetyThresholdUsd)})`,
                  fill: "#F59E0B",
                  fontSize: 11,
                  position: "top",
                }}
              />

              <Area
                type="monotone"
                dataKey="balance"
                stroke="#10B981"
                strokeWidth={3}
                fill="url(#emeraldGradient)"
                dot={{ fill: "#10B981", r: 4, stroke: "#0B0F17", strokeWidth: 2 }}
                activeDot={{ r: 7, fill: "#4edea3", stroke: "#0B0F17", strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-[#94A3B8] text-sm">
            Loading interactive wealth forecast engine...
          </div>
        )}
      </div>
    </section>
  );
}

