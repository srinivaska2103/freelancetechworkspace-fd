'use client';

import { useQuery } from '@tanstack/react-query';
import { 
  ReceiptText, 
  Download, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  XCircle 
} from 'lucide-react';
import { reportService } from '@/features/reports/services/report.service';
import { Spinner } from '@/components/common/Feedback';

export default function ExpenseReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['reports-expenses'],
    queryFn: () => reportService.getExpenses()
  });

  const summary = data?.summary || {};
  const categoryBreakdown = data?.categoryBreakdown || {};
  const expenses = data?.expenses || [];

  const handleExportCSV = () => {
    const headers = ['Date', 'Category', 'Description', 'Project', 'Created By', 'Status', 'Amount'];
    const rows = expenses.map(e => [
      e.date ? new Date(e.date).toLocaleDateString('en-IN') : 'N/A',
      e.category,
      `"${(e.description || '').replace(/"/g, '""')}"`,
      `"${e.project?.name || 'General'}"`,
      `"${e.createdByUser ? `${e.createdByUser.firstName} ${e.createdByUser.lastName}` : 'N/A'}"`,
      e.status,
      e.amount
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VexaTech_Expense_Audit_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Corporate Expense Reports</h1>
          <p className="text-xs text-slate-500 mt-1">Audit of submitted, approved, and pending corporate expenditures.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Expense CSV
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Submitted</span>
              <div className="text-2xl font-black text-slate-900 mt-2">
                ₹{Number(summary.totalSubmitted || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">{summary.count || 0} claims logged</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Approved Disbursements</span>
              <div className="text-2xl font-black text-emerald-600 mt-2">
                ₹{Number(summary.totalApproved || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Validated corporate expenses</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Approvals</span>
              <div className="text-2xl font-black text-amber-600 mt-2">
                ₹{Number(summary.totalPending || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Awaiting management review</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rejected Claims</span>
              <div className="text-2xl font-black text-rose-600 mt-2">
                ₹{Number(summary.totalRejected || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Declined or non-compliant</div>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-1">Expenses by Category</h3>
            <p className="text-xs text-slate-500 mb-4">Expenditure allocations across functional operational codes.</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Object.entries(categoryBreakdown).map(([category, amount]) => (
                <div key={category} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                    {category.replace('_', ' ')}
                  </div>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    ₹{Number(amount).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

