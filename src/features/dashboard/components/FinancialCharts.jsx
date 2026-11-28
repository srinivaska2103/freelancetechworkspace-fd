'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { formatCurrency } from '@/utils';
import { TrendingUp, BarChart3 } from 'lucide-react';

export function FinancialCharts({ revenueData, selectedYear, onYearChange }) {
  const breakdown = revenueData?.monthlyBreakdown || [];
  const summary = revenueData?.summary || {};

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart A: Monthly Collections vs Invoiced Volume */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between pb-4 border-b border-[#E8E6F0] dark:border-[#262447]">
          <div>
            <h3 className="text-sm font-bold text-[#17172B] dark:text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#6A00F4]" />
              <span>Monthly Invoiced vs Collected Collections</span>
            </h3>
            <p className="text-xs text-[#71718A] mt-0.5">
              12-month comparison between billable invoices and cash received
            </p>
          </div>
          <select
            value={selectedYear}
            onChange={(e) => onYearChange(parseInt(e.target.value, 10))}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-[#E8E6F0] dark:border-[#262447] bg-[#FAFAFC] dark:bg-[#101025] text-[#17172B] dark:text-slate-200"
          >
            {[2025, 2026, 2027].map((y) => (
              <option key={y} value={y}>
                FY {y}
              </option>
            ))}
          </select>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={breakdown} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e6f0" opacity={0.6} />
              <XAxis dataKey="monthName" stroke="#71718a" fontSize={11} />
              <YAxis
                stroke="#71718a"
                fontSize={11}
                tickFormatter={(val) => `₹${val / 1000}k`}
              />
              <Tooltip
                formatter={(val) => [formatCurrency(val), '']}
                contentStyle={{ backgroundColor: '#101025', borderColor: '#21163B', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="invoicedAmount" name="Invoiced" fill="#D414A5" radius={[6, 6, 0, 0]} />
              <Bar dataKey="collectedRevenue" name="Collected Cash" fill="#6A00F4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="pt-3 border-t border-[#E8E6F0] dark:border-[#262447] flex items-center justify-between text-xs text-[#71718A]">
          <span>Annual Invoiced: <strong className="text-[#17172B] dark:text-white">{formatCurrency(summary.totalInvoiced || 0)}</strong></span>
          <span>Annual Collected: <strong className="text-[#15803D]">{formatCurrency(summary.totalCollected || 0)}</strong></span>
        </div>
      </div>

      {/* Chart B: Monthly Net Cash Flow vs Expenditure */}
      <div className="p-6 rounded-3xl bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] shadow-sm flex flex-col justify-between">
        <div className="flex items-center justify-between pb-4 border-b border-[#E8E6F0] dark:border-[#262447]">
          <div>
            <h3 className="text-sm font-bold text-[#17172B] dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#15803D]" />
              <span>Net Cash Flow & Expenditure Trajectory</span>
            </h3>
            <p className="text-xs text-[#71718A] mt-0.5">
              Net cash surplus after subtracting operating expenses
            </p>
          </div>
          <span className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-xl bg-[#DCFCE7] text-[#15803D] dark:bg-[#15803D]/20 dark:text-[#4ADE80] border border-[#BBF7D0]">
            Surplus: {formatCurrency(summary.netCashFlow || 0)}
          </span>
        </div>

        <div className="h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={breakdown} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8e6f0" opacity={0.6} />
              <XAxis dataKey="monthName" stroke="#71718a" fontSize={11} />
              <YAxis
                stroke="#71718a"
                fontSize={11}
                tickFormatter={(val) => `₹${val / 1000}k`}
              />
              <Tooltip
                formatter={(val) => [formatCurrency(val), '']}
                contentStyle={{ backgroundColor: '#101025', borderColor: '#21163B', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#FF4B35" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="netCashFlow" name="Net Cash Surplus" stroke="#15803D" strokeWidth={2.5} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="pt-3 border-t border-[#E8E6F0] dark:border-[#262447] flex items-center justify-between text-xs text-[#71718A]">
          <span>Annual Expenses: <strong className="text-[#DC2626]">{formatCurrency(summary.totalExpenses || 0)}</strong></span>
          <span>Net Surplus: <strong className="text-[#15803D]">{formatCurrency(summary.netCashFlow || 0)}</strong></span>
        </div>
      </div>
    </div>
  );
}

