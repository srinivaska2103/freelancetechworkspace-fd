'use client';

import { Wallet } from 'lucide-react';

const formatInr = (val) => {
  const num = Number(val) || 0;
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export function FinancialOverview({ stats }) {
  const fin = stats?.finance || {};

  const supporting = [
    { label: 'Total Signed Value', value: formatInr(fin.totalProjectValue) },
    { label: 'Advance Received', value: formatInr(fin.advanceReceived) },
    { label: 'Net Payments Collected', value: formatInr(fin.totalPaymentsCollected) },
    { label: 'Outstanding Receivables', value: formatInr(fin.outstandingPayments) },
    { label: 'Completed Refunds', value: formatInr(fin.totalRefunds) },
    { label: 'Monthly Expenses', value: formatInr(fin.monthlyExpenses) }
  ];

  return (
    <div className="bg-white border border-[#E9E5EF] rounded-2xl p-5 shadow-2xs">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#F0EDF5]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#F0E5FF] text-[#873CE8] flex items-center justify-center">
            <Wallet className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#211B2C]">Financial Overview</h2>
            <p className="text-[11px] text-[#777281]">Cash Basis Only &bull; Currency: INR (₹)</p>
          </div>
        </div>
        <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-[#F5F3FA] text-[#702BC5] border border-[#E9E5EF]">
          Cash Basis Only
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 pt-4 items-center">
        <div className="p-4 rounded-xl bg-[#F8F7FC] border border-[#E9E5EF]">
          <span className="text-xs font-medium text-[#777281] block">Net Cash Surplus</span>
          <div className="text-2xl font-bold text-[#211B2C] mt-1">
            {formatInr(fin.netCashSurplus)}
          </div>
          <span className="text-[11px] text-[#16A085] font-medium mt-1 block">
            Collected minus approved expenses
          </span>
        </div>

        <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {supporting.map((item) => (
            <div key={item.label} className="p-3 rounded-xl border border-[#F0EDF5] bg-white">
              <span className="text-[11px] text-[#777281] block truncate">{item.label}</span>
              <span className="text-sm font-bold text-[#211B2C] mt-1 block">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
