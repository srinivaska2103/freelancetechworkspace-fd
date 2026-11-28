'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  IndianRupee, 
  Wallet, 
  CreditCard, 
  RotateCcw, 
  Download, 
  Clock, 
  Receipt,
  FileSpreadsheet
} from 'lucide-react';
import { reportService } from '@/features/reports/services/report.service';
import { Spinner } from '@/components/common/Feedback';

export default function FinancialReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['reports-finance'],
    queryFn: () => reportService.getFinance()
  });

  const summary = data?.summary || {};
  const paymentMethods = data?.paymentMethods || {};
  const expenseCategories = data?.expenseCategories || {};

  const handleExportCSV = () => {
    const rows = [
      ['Financial Metric', 'Amount (INR)'],
      ['Adjusted Invoiced Revenue', summary.totalInvoiced || 0],
      ['Cash Collected', summary.cashCollected || 0],
      ['Refunded Amount', summary.refundedAmount || 0],
      ['Net Cash Collected', summary.netCashCollected || 0],
      ['Expenses Paid', summary.expensesPaid || 0],
      ['Net Cash Position', summary.netCashPosition || 0],
      ['Outstanding Receivables', summary.outstandingReceivables || 0]
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FreelanceTech_Financial_Statement_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Financial Performance & Liquidity</h1>
          <p className="text-xs text-slate-500 mt-1">
            Cash collected vs. invoiced revenue, verified refunds, corporate expense deductions, and net liquid surplus.
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Financial CSV
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : (
        <>
          {/* Statutory Financial Definitions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Invoiced Revenue</span>
              <div className="text-2xl font-black text-slate-900 mt-2">
                ₹{Number(summary.totalInvoiced || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Adjusted for credit notes</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Net Cash Collected</span>
              <div className="text-2xl font-black text-emerald-600 mt-2">
                ₹{Number(summary.netCashCollected || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Cash Inflows − Completed Refunds</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Approved Expenses Paid</span>
              <div className="text-2xl font-black text-rose-600 mt-2">
                ₹{Number(summary.expensesPaid || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Verified corporate payouts</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs bg-linear-to-br from-white to-blue-50/40">
              <span className="text-xs font-bold text-[#5400C7] uppercase tracking-wider">Net Cash Position</span>
              <div className="text-2xl font-black text-blue-900 mt-2">
                ₹{Number(summary.netCashPosition || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Cash Collected − Expenses Paid</div>
            </div>
          </div>

          {/* Breakdown Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Payment Methods */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-1">Collections by Payment Method</h3>
              <p className="text-xs text-slate-500 mb-4">Breakdown of completed client incoming payments.</p>

              {Object.keys(paymentMethods).length === 0 ? (
                <div className="text-xs text-slate-400 py-6 text-center">No payment transactions recorded yet.</div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(paymentMethods).map(([method, amount]) => (
                    <div key={method} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-semibold text-xs text-slate-700">{method.replace('_', ' ')}</span>
                      <span className="font-bold text-xs text-slate-900">
                        ₹{Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Expense Categories */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-1">Expenses by Category</h3>
              <p className="text-xs text-slate-500 mb-4">Breakdown of approved corporate disbursements.</p>

              {Object.keys(expenseCategories).length === 0 ? (
                <div className="text-xs text-slate-400 py-6 text-center">No approved expenses recorded yet.</div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(expenseCategories).map(([category, amount]) => (
                    <div key={category} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-semibold text-xs text-slate-700">{category.replace('_', ' ')}</span>
                      <span className="font-bold text-xs text-rose-600">
                        ₹{Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

