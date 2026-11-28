'use client';

import { useQuery } from '@tanstack/react-query';
import { 
  UserCog, 
  Download, 
  Building2, 
  CheckCircle2, 
  Calendar 
} from 'lucide-react';
import { reportService } from '@/features/reports/services/report.service';
import { Spinner } from '@/components/common/Feedback';

export default function EmployeeReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['reports-employees'],
    queryFn: () => reportService.getEmployees()
  });

  const totalEmployees = data?.totalEmployees || 0;
  const activeEmployees = data?.activeEmployees || 0;
  const deptDistribution = data?.deptDistribution || {};
  const employees = data?.employees || [];

  const handleExportCSV = () => {
    const headers = ['Employee Code', 'Name', 'Email', 'Department', 'Designation', 'Status', 'Joining Date'];
    const rows = employees.map(e => [
      e.employeeCode || 'EMP',
      `"${e.name}"`,
      e.email,
      `"${e.department}"`,
      `"${e.designation}"`,
      e.status,
      e.joiningDate ? new Date(e.joiningDate).toLocaleDateString('en-IN') : 'N/A'
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VexaTech_Workforce_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Workforce & Human Capital Analytics</h1>
          <p className="text-xs text-slate-500 mt-1">Staff directory metrics, departmental distributions, and employment status.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Workforce CSV
        </button>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Headcount</span>
              <div className="text-2xl font-black text-slate-900 mt-2">{totalEmployees}</div>
              <div className="text-[11px] text-slate-400 mt-1">Registered employee profiles</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Personnel</span>
              <div className="text-2xl font-black text-emerald-600 mt-2">{activeEmployees}</div>
              <div className="text-[11px] text-slate-400 mt-1">Full-time active workforce</div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Departments</span>
              <div className="text-2xl font-black text-[#6A00F4] mt-2">{Object.keys(deptDistribution).length}</div>
              <div className="text-[11px] text-slate-400 mt-1">Organizational functional units</div>
            </div>
          </div>

          {/* Department Breakdown */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-1">Department Headcount Distribution</h3>
            <p className="text-xs text-slate-500 mb-4">Personnel allocation per corporate unit.</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Object.entries(deptDistribution).map(([dept, count]) => (
                <div key={dept} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{dept}</div>
                  <div className="text-xl font-bold text-slate-900 mt-1">{count} Staff</div>
                </div>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Personnel Roster</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-5 py-3">Employee</th>
                    <th className="px-5 py-3">Department & Role</th>
                    <th className="px-5 py-3">Joining Date</th>
                    <th className="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {employees.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-900">{e.name}</div>
                        <div className="text-[11px] text-slate-400">{e.employeeCode || 'EMP'} • {e.email}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-slate-800">{e.department}</div>
                        <div className="text-[11px] text-slate-400">{e.designation}</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 font-medium">
                        {e.joiningDate ? new Date(e.joiningDate).toLocaleDateString('en-IN') : 'N/A'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {e.status}
                        </span>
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

