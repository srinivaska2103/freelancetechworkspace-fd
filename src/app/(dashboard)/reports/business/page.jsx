'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart3, 
  TrendingUp, 
  IndianRupee, 
  FolderKanban, 
  Users, 
  Download, 
  FileSpreadsheet,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { reportService } from '@/features/reports/services/report.service';
import { Spinner } from '@/components/common/Feedback';

export default function BusinessReportsPage() {
  const [selectedRange, setSelectedRange] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['reports-business', selectedRange],
    queryFn: () => reportService.getBusiness()
  });

  const growth = data?.growth || {};
  const performance = data?.performance || {};
  const statusDist = data?.projectStatusDist || {};

  const handleExportCSV = () => {
    const rows = [
      ['Metric', 'Value'],
      ['New Clients', growth.newClients || 0],
      ['New Projects', growth.newProjects || 0],
      ['Total Active Workforce', growth.totalEmployees || 0],
      ['Quotation Conversion Rate', `${growth.quotationConversionRate || 0}%`],
      ['Total Project Portfolio Value', performance.totalProjectValue || 0],
      ['Total Approved Quotes Value', performance.approvedQuotationValue || 0]
    ];
    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VexaTech_Business_Performance_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Business Performance & Growth</h1>
          <p className="text-xs text-slate-500 mt-1">Growth trajectories, quotation conversion rates, and project pipeline evaluation.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Business CSV
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Portfolio Value</span>
              <div className="text-2xl font-black text-slate-900 mt-2">
                ₹{Number(performance.totalProjectValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Aggregated signed contracts</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Approved Quotations Value</span>
              <div className="text-2xl font-black text-emerald-600 mt-2">
                ₹{Number(performance.approvedQuotationValue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {growth.approvedQuotations || 0} approved / {growth.totalQuotations || 0} total quotes
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quote Conversion Rate</span>
              <div className="text-2xl font-black text-[#6A00F4] mt-2">
                {growth.quotationConversionRate || 0}%
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Lead quotation success ratio</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Workforce</span>
              <div className="text-2xl font-black text-purple-600 mt-2">
                {growth.totalEmployees || 0} Staff
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Personnel delivering operations</div>
            </div>
          </div>

          {/* Project Distribution Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-1">Project Portfolio Distribution</h3>
            <p className="text-xs text-slate-500 mb-6">Status breakdown of corporate projects currently logged in PostgreSQL.</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {['NOT_STARTED', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED'].map((status) => {
                const count = statusDist[status] || 0;
                return (
                  <div key={status} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                      {status.replace('_', ' ')}
                    </div>
                    <div className="text-2xl font-bold text-slate-900 mt-2">{count}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

