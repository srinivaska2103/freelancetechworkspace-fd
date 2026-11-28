'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Wallet, IndianRupee, FileText, CheckCircle, Clock } from 'lucide-react';
import { LoadingSpinner } from '@/components/common/Feedback';
import { formatCurrency } from '@/utils';
import { useAuthStore } from '@/store';
import axios from '@/lib/axios';

export default function EmployeePaymentsPage() {
  const { user } = useAuthStore();
  const [payrolls, setPayrolls] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchPayrolls() {
      setIsLoading(true);
      try {
        const res = await axios.get('/hrm/payroll');
        setPayrolls(res.data?.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchPayrolls();
  }, [user]);

  const latestPayroll = payrolls[0] || null;
  const baseSalary = Number(latestPayroll?.basicSalary) || 0;
  const netSalary = Number(latestPayroll?.netSalary) || 0;
  const deductions = Number(latestPayroll?.deductions) || 0;

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <LoadingSpinner size="lg" />
        <p className="mt-3 text-xs font-mono text-slate-400">Loading Compensation History...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments & Salary Ledger"
        subtitle="Review your monthly compensation disbursal records and salary slips."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Base Salary</span>
            <Wallet className="w-5 h-5 text-[#6A00F4]" />
          </div>
          <div className="text-2xl font-extrabold text-[#17172B] mt-2">
            {baseSalary > 0 ? `${formatCurrency(baseSalary)} / mo` : 'Pending Structure'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Designated basic salary</div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Last Disbursal</span>
            <CheckCircle className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-2">
            {netSalary > 0 ? formatCurrency(netSalary) : '₹0.00'}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {latestPayroll?.paymentMethod ? `Credited via ${latestPayroll.paymentMethod}` : 'No recent payout recorded'}
          </div>
        </div>

        <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Deductions</span>
            <IndianRupee className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-[#17172B] mt-2">
            {deductions > 0 ? formatCurrency(deductions) : '₹0.00'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Statutory & tax deductions</div>
        </div>
      </div>

      <div className="bg-white border border-[#E8E6F0] rounded-[16px] p-6 shadow-xs">
        <h3 className="font-bold text-base text-[#17172B] mb-4">Official Payslip History</h3>
        {payrolls.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No issued payslips found for your account. Once payroll is processed, your slips will appear here.
          </div>
        ) : (
          <div className="divide-y divide-[#E8E6F0]">
            {payrolls.map((p) => (
              <div key={p.id} className="py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-[#6A00F4]" />
                  <div>
                    <div className="font-semibold text-sm text-[#17172B]">
                      Salary Slip — {p.month} {p.year}
                    </div>
                    <div className="text-xs text-slate-400 font-mono">
                      Payroll Ref: {p.payrollNo || p.id?.slice(0, 8)} • Net: {formatCurrency(p.netSalary)}
                    </div>
                  </div>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  p.status === 'PAID' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {p.status || 'PAID'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
