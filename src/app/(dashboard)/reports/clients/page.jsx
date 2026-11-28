'use client';

import { useQuery } from '@tanstack/react-query';
import { 
  Users, 
  Download, 
  Target, 
  Building2, 
  TrendingUp, 
  CreditCard 
} from 'lucide-react';
import { reportService } from '@/features/reports/services/report.service';
import { Spinner } from '@/components/common/Feedback';
import Link from 'next/link';

export default function ClientReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['reports-clients'],
    queryFn: () => reportService.getClients()
  });

  const kpis = data?.kpis || {};
  const clients = data?.clients || [];

  const handleExportCSV = () => {
    const headers = ['Company Name', 'Industry', 'Status', 'Projects', 'Invoiced Amount', 'Paid Amount', 'Outstanding Amount'];
    const rows = clients.map(c => [
      `"${c.companyName}"`,
      c.industry || 'General',
      c.status,
      c.projectsCount,
      c.invoicedAmount,
      c.paidAmount,
      c.outstandingAmount
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VexaTech_Client_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Client Accounts & Conversion</h1>
          <p className="text-xs text-slate-500 mt-1">Lead acquisition funnel, quote approvals, billings, and account receivables.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Client CSV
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
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Accounts</span>
              <div className="text-2xl font-black text-slate-900 mt-2">{kpis.totalClients || 0}</div>
              <div className="text-[11px] text-slate-400 mt-1">Enterprise contracted clients</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Lead Conversion</span>
              <div className="text-2xl font-black text-emerald-600 mt-2">{kpis.leadConversionRate || 0}%</div>
              <div className="text-[11px] text-slate-400 mt-1">{kpis.convertedLeads || 0} converted / {kpis.totalLeads || 0} leads</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quotation Wins</span>
              <div className="text-2xl font-black text-[#6A00F4] mt-2">{kpis.approvedQuotations || 0}</div>
              <div className="text-[11px] text-slate-400 mt-1">Approved corporate proposals</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Proposals</span>
              <div className="text-2xl font-black text-purple-600 mt-2">{kpis.totalQuotations || 0}</div>
              <div className="text-[11px] text-slate-400 mt-1">Generated and submitted</div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Client Accounts Performance Matrix</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-5 py-3">Client Company</th>
                    <th className="px-5 py-3">Industry & Status</th>
                    <th className="px-5 py-3 text-center">Projects</th>
                    <th className="px-5 py-3 text-right">Invoiced</th>
                    <th className="px-5 py-3 text-right">Paid</th>
                    <th className="px-5 py-3 text-right">Outstanding</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {clients.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <Link href={`/crm/clients/${c.id}`} className="font-semibold text-[#6A00F4] hover:underline">
                          {c.companyName}
                        </Link>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-slate-800">{c.industry || 'Technology & Services'}</div>
                        <span className={`inline-block mt-0.5 px-2 py-0.2 rounded-full text-[10px] font-semibold ${
                          c.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {c.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-center font-medium text-slate-700">
                        {c.projectsCount}
                      </td>
                      <td className="px-5 py-3.5 text-right font-medium text-slate-800">
                        ₹{Number(c.invoicedAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3.5 text-right font-semibold text-emerald-600">
                        ₹{Number(c.paidAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3.5 text-right font-bold text-amber-600">
                        ₹{Number(c.outstandingAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

