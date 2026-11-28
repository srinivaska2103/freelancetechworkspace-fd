'use client';

import { useQuery } from '@tanstack/react-query';
import { 
  FolderKanban, 
  Download, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  IndianRupee, 
  TrendingUp 
} from 'lucide-react';
import { reportService } from '@/features/reports/services/report.service';
import { Spinner } from '@/components/common/Feedback';

export default function ProjectReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['reports-projects'],
    queryFn: () => reportService.getProjects()
  });

  const kpis = data?.kpis || {};
  const projects = data?.projects || [];

  const handleExportCSV = () => {
    const headers = ['Project Name', 'Client', 'Status', 'Priority', 'Budget', 'Progress (%)', 'Tasks Completed', 'Total Tasks'];
    const rows = projects.map(p => [
      `"${p.name}"`,
      `"${p.clientName}"`,
      p.status,
      p.priority,
      p.budget,
      p.progress,
      p.completedTasks,
      p.totalTasks
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FreelanceTech_Projects_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Project Performance & Delivery</h1>
          <p className="text-xs text-slate-500 mt-1">Authoritative project progress, milestone completion rates, and portfolio financials.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Projects CSV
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
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Contracted Budget</span>
              <div className="text-2xl font-black text-slate-900 mt-2">
                ₹{Number(kpis.totalBudget || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">{kpis.totalProjects || 0} registered projects</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Collected Cash</span>
              <div className="text-2xl font-black text-emerald-600 mt-2">
                ₹{Number(kpis.totalCollected || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Advance & milestone receipts</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Execution Expenses</span>
              <div className="text-2xl font-black text-rose-600 mt-2">
                ₹{Number(kpis.totalExpenses || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] text-slate-400 mt-1">Direct project expenditures</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Execution Health</span>
              <div className="text-2xl font-black text-[#6A00F4] mt-2">
                {kpis.activeProjects || 0} Active / {kpis.delayedProjects || 0} Delayed
              </div>
              <div className="text-[11px] text-slate-400 mt-1">{kpis.completedProjects || 0} successfully delivered</div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Project Performance Matrix</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-5 py-3">Project & Client</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Budget</th>
                    <th className="px-5 py-3 text-center">Progress</th>
                    <th className="px-5 py-3 text-center">Tasks Velocity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {projects.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{p.name}</div>
                        <div className="text-[11px] text-slate-400">{p.clientName}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-full ${
                          p.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          p.status === 'DELAYED' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                          'bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]'
                        }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-medium text-slate-900">
                        ₹{Number(p.budget).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <div className="w-20 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-[#6A00F4] h-1.5 rounded-full" style={{ width: `${Math.min(100, p.progress || 0)}%` }}></div>
                          </div>
                          <span className="font-semibold text-[11px] text-slate-700">{p.progress}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-center font-medium text-slate-600">
                        {p.completedTasks} / {p.totalTasks}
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

