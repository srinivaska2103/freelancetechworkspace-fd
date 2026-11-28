'use client';

import { useQuery } from '@tanstack/react-query';
import { 
  CreditCard, 
  Download, 
  ArrowUpRight, 
  Users, 
  FolderKanban, 
  Receipt 
} from 'lucide-react';
import { reportService } from '@/features/reports/services/report.service';
import { Spinner } from '@/components/common/Feedback';

export default function RevenueReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['reports-revenue'],
    queryFn: () => reportService.getRevenue()
  });

  const totalRevenue = data?.totalRevenue || 0;
  const clientRevenue = data?.clientRevenue || {};
  const projectRevenue = data?.projectRevenue || {};
  const recentPayments = data?.recentPayments || [];

  const handleExportCSV = () => {
    const headers = ['Payment Date', 'Client', 'Project', 'Method', 'Reference', 'Amount'];
    const rows = recentPayments.map(p => [
      p.paymentDate ? new Date(p.paymentDate).toLocaleDateString('en-IN') : 'N/A',
      `"${p.client?.companyName || 'General'}"`,
      `"${p.project?.name || 'General'}"`,
      p.paymentMethod,
      p.paymentReference || 'N/A',
      p.amount
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VexaTech_Revenue_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Revenue & Inflow Breakdown</h1>
          <p className="text-xs text-slate-500 mt-1">
            Reconciled revenue streams categorized by enterprise client account, contracted project, and payment method.
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Inflow CSV
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Realized Revenue</span>
              <div className="text-3xl font-black text-emerald-600 mt-1">
                ₹{Number(totalRevenue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-xs text-slate-400 mt-1">{recentPayments.length} verified completed transactions</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Client-wise Revenue */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-1">Revenue by Client Account</h3>
              <p className="text-xs text-slate-500 mb-4">Total payments received per enterprise client.</p>

              {Object.keys(clientRevenue).length === 0 ? (
                <div className="text-xs text-slate-400 py-6 text-center">No client payments recorded.</div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(clientRevenue).map(([client, amount]) => (
                    <div key={client} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-semibold text-xs text-slate-800">{client}</span>
                      <span className="font-bold text-xs text-slate-900">
                        ₹{Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Project-wise Revenue */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h3 className="text-base font-bold text-slate-900 mb-1">Revenue by Project</h3>
              <p className="text-xs text-slate-500 mb-4">Milestone and advance billings collected per project.</p>

              {Object.keys(projectRevenue).length === 0 ? (
                <div className="text-xs text-slate-400 py-6 text-center">No project payments recorded.</div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(projectRevenue).map(([project, amount]) => (
                    <div key={project} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <span className="font-semibold text-xs text-slate-800">{project}</span>
                      <span className="font-bold text-xs text-slate-900">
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

