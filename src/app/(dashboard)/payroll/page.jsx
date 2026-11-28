'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  CreditCard, 
  Plus, 
  Calendar, 
  Download, 
  CheckCircle2, 
  Clock, 
  FileText, 
  AlertCircle,
  Building2,
  IndianRupee,
  Filter,
  UserCheck,
  Trash2
} from 'lucide-react';
import { hrmService } from '@/features/hrm/services/hrm.service';
import hrService from '@/features/hr/services/hr.service';
import { Spinner } from '@/components/common/Feedback';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';
import { confirmModal } from '@/components/common/ConfirmDialog';
import { toast } from '@/components/common/Toast';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function PayrollPage() {
  const queryClient = useQueryClient();
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [paymentData, setPaymentData] = useState({
    paymentMethod: 'BANK_TRANSFER',
    paymentReference: '',
    paymentDate: new Date().toISOString().split('T')[0]
  });

  // Generate modal fields
  const [generateForm, setGenerateForm] = useState({
    employeeId: '',
    month: currentDate.getMonth() + 1,
    year: currentDate.getFullYear(),
    basicSalary: '',
    bonus: 0,
    deductions: 0
  });

  const [employeeSalaryStructure, setEmployeeSalaryStructure] = useState(null);
  const [loadingStructure, setLoadingStructure] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch Payroll records
  const { data: payrollData, isLoading } = useQuery({
    queryKey: ['payrolls', selectedMonth, selectedYear],
    queryFn: () => hrmService.listPayrolls({ month: selectedMonth, year: selectedYear })
  });

  const payrolls = payrollData?.data || (Array.isArray(payrollData) ? payrollData : []);

  // Fetch Employees for generator
  const { data: employeesData } = useQuery({
    queryKey: ['employees-for-payroll'],
    queryFn: () => hrService.listEmployees({ limit: 100, status: 'ACTIVE' })
  });
  const rawEmployees = employeesData?.data?.employees || employeesData?.data || (Array.isArray(employeesData) ? employeesData : []);
  const employees = (Array.isArray(rawEmployees) ? rawEmployees : []).filter(
    (emp) => !['CEO', 'ADMIN'].includes((emp.user?.role || '').toUpperCase())
  );

  // Mutations
  const generateMutation = useMutation({
    mutationFn: (data) => hrmService.generatePayroll(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['payrolls']);
      setShowGenerateModal(false);
      setGenerateForm({
        employeeId: '',
        month: selectedMonth,
        year: selectedYear,
        bonus: 0,
        deductions: 0
      });
      setErrorMsg('');
      toast.success('Employee payroll processed successfully');
    },
    onError: (err) => {
      const msg = err.response?.data?.message || err.message || 'Failed to process payroll';
      setErrorMsg(msg);
      toast.error(msg);
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, data }) => hrmService.updatePayrollStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['payrolls']);
      setShowPayModal(false);
      setSelectedPayroll(null);
      toast.success('Salary disbursement recorded successfully');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || err.message || 'Failed to disburse salary');
    }
  });

  const deletePayrollMutation = useMutation({
    mutationFn: (id) => hrmService.deletePayroll(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['payrolls']);
      toast.success('Payroll record deleted successfully');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || err.message || 'Failed to delete payroll record');
    }
  });

  const handleDeletePayroll = async (payroll) => {
    const empName = payroll.employee?.user ? `${payroll.employee.user.firstName} ${payroll.employee.user.lastName}` : 'this employee';
    const confirmed = await confirmModal(`Are you sure you want to delete the payroll record for ${empName}? This action cannot be undone.`, {
      title: 'Delete Payroll Record',
      confirmText: 'Delete Record',
      cancelText: 'Keep Payroll',
      type: 'danger'
    });

    if (confirmed) {
      deletePayrollMutation.mutate(payroll.id);
    }
  };

  const handleEmployeeChange = async (empId) => {
    setGenerateForm(prev => ({ ...prev, employeeId: empId, basicSalary: '' }));
    setEmployeeSalaryStructure(null);
    if (!empId) return;

    setLoadingStructure(true);
    try {
      const struct = await hrmService.getSalaryStructure(empId);
      if (struct) {
        setEmployeeSalaryStructure(struct);
        if (struct.basicSalary) {
          setGenerateForm(prev => ({
            ...prev,
            employeeId: empId,
            basicSalary: String(struct.basicSalary)
          }));
        }
      }
    } catch (err) {
      console.warn('Salary structure not configured yet for employee:', err);
    } finally {
      setLoadingStructure(false);
    }
  };

  const handleGenerate = (e) => {
    if (!generateForm.employeeId) {
      setErrorMsg('Please select an employee');
      return;
    }
    generateMutation.mutate({
      ...generateForm,
      month: Number(generateForm.month),
      year: Number(generateForm.year),
      bonus: Number(generateForm.bonus) || 0,
      deductions: Number(generateForm.deductions) || 0
    });
  };

  const handleDisbursePayment = (e) => {
    e.preventDefault();
    if (!selectedPayroll) return;
    updateStatusMutation.mutate({
      id: selectedPayroll.id,
      data: {
        status: 'PAID',
        ...paymentData
      }
    });
  };

  // Aggregates
  const totalGross = payrolls.reduce((sum, p) => {
    const gross = (Number(p.basicSalary) || 0) + (Number(p.allowances) || 0) + (Number(p.bonus) || 0);
    return sum + gross;
  }, 0);
  const totalDeductions = payrolls.reduce((sum, p) => sum + (Number(p.deductions) || 0), 0);
  const totalNet = payrolls.reduce((sum, p) => sum + (Number(p.netSalary) || 0), 0);
  const paidCount = payrolls.filter(p => p.status === 'PAID').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Monthly Payroll & Salary Disbursement</h1>
          <p className="text-xs text-slate-500 mt-1">
            Calculate gross pay, statutory withholdings, bonuses, and issue verified employee compensation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setGenerateForm({
                ...generateForm,
                month: selectedMonth,
                year: selectedYear
              });
              setShowGenerateModal(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white text-xs font-semibold rounded-xl shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Process Employee Payroll
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Total Gross Salary</div>
          <div className="text-xl font-bold text-slate-900 mt-1">₹{totalGross.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
          <div className="text-[11px] text-slate-400 mt-1">{payrolls.length} payslips computed</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Statutory Deductions</div>
          <div className="text-xl font-bold text-rose-600 mt-1">₹{totalDeductions.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
          <div className="text-[11px] text-slate-400 mt-1">EPF, PT & withholding taxes</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Net Disbursement Pool</div>
          <div className="text-xl font-bold text-emerald-600 mt-1">₹{totalNet.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
          <div className="text-[11px] text-slate-400 mt-1">Net take-home payable</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Payment Completion</div>
          <div className="text-xl font-bold text-[#6A00F4] mt-1">{paidCount} / {payrolls.length}</div>
          <div className="text-[11px] text-slate-400 mt-1">{payrolls.length - paidCount} pending settlement</div>
        </div>
      </div>

      {/* Period Selector Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
            <Calendar className="w-4 h-4 text-[#6A00F4]" />
            <span>Payroll Period:</span>
          </div>
          <CustomSelect
            value={String(selectedMonth)}
            onChange={(val) => setSelectedMonth(Number(val))}
            className="w-36"
            options={MONTH_NAMES.map((name, idx) => ({
              value: String(idx + 1),
              label: name
            }))}
          />
          <CustomSelect
            value={String(selectedYear)}
            onChange={(val) => setSelectedYear(Number(val))}
            className="w-28"
            options={[2024, 2025, 2026, 2027].map((yr) => ({
              value: String(yr),
              label: String(yr)
            }))}
          />
        </div>

        <div className="text-xs text-slate-500">
          Showing records for <span className="font-semibold text-slate-800">{MONTH_NAMES[selectedMonth - 1]} {selectedYear}</span>
        </div>
      </div>

      {/* Payroll Records Table */}
      {isLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : payrolls.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-800">No Payroll Processed for {MONTH_NAMES[selectedMonth - 1]} {selectedYear}</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Generate monthly payroll to compute basic salary, allowances, and print standard payslips.
          </p>
          <button
            onClick={() => setShowGenerateModal(true)}
            className="mt-4 px-4 py-2 bg-[#6A00F4] text-white text-xs font-semibold rounded-xl hover:bg-[#5400C7] transition-colors"
          >
            Compute First Payroll
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-5 py-3 text-right">Basic Pay</th>
                  <th className="px-5 py-3 text-right">Allowances & Bonus</th>
                  <th className="px-5 py-3 text-right">Deductions</th>
                  <th className="px-5 py-3 text-right">Net Payable</th>
                  <th className="px-5 py-3 text-center">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payrolls.map((payroll) => {
                  const emp = payroll.employee;
                  const empName = emp?.user ? `${emp.user.firstName} ${emp.user.lastName}` : 'Employee';
                  const allowancesTotal = (Number(payroll.allowances) || 0) + (Number(payroll.bonus) || 0);

                  return (
                    <tr key={payroll.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">{empName}</div>
                        <div className="text-[11px] text-slate-400">
                          {emp?.employeeCode || 'EMP'} • {emp?.designation?.title || 'Staff'}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right font-medium text-slate-700">
                        ₹{Number(payroll.basicSalary || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-4 text-right text-emerald-600 font-medium">
                        +₹{allowancesTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        {Number(payroll.bonus || 0) > 0 && (
                          <div className="text-[10px] text-emerald-700 font-semibold">
                            (Bonus: ₹{Number(payroll.bonus).toLocaleString('en-IN')})
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right text-rose-600 font-medium">
                        -₹{Number(payroll.deductions || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-4 text-right font-bold text-slate-900">
                        ₹{Number(payroll.netSalary || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full ${
                          payroll.status === 'PAID' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : payroll.status === 'PROCESSED'
                            ? 'bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {payroll.status}
                        </span>
                        {payroll.paymentDate && (
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {new Date(payroll.paymentDate).toLocaleDateString('en-IN')}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {payroll.status !== 'PAID' ? (
                            <button
                              onClick={() => {
                                setSelectedPayroll(payroll);
                                setShowPayModal(true);
                              }}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-medium shadow-xs transition-colors"
                            >
                              Disburse
                            </button>
                          ) : (
                            <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              Settled
                            </span>
                          )}

                          <button
                            onClick={() => handleDeletePayroll(payroll)}
                            disabled={deletePayrollMutation.isPending}
                            title="Delete payroll record"
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Generate Payroll Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 mb-1">Compute Employee Payroll</h3>
            <p className="text-xs text-slate-500 mb-4">
              Select employee and period to auto-calculate gross pay, tax deductions, and net salary.
            </p>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleGenerate} className="space-y-4">
              <CustomSelect
                label="Select Employee"
                required
                searchable
                value={generateForm.employeeId}
                onChange={handleEmployeeChange}
                placeholder="-- Choose Employee --"
                options={[
                  { value: '', label: '-- Choose Employee --' },
                  ...employees.map((emp) => ({
                    value: emp.id,
                    label: `${emp.user?.firstName || ''} ${emp.user?.lastName || ''} (${emp.employeeCode || 'EMP'}) - ${emp.department?.name || 'Operations'}`
                  }))
                ]}
              />

              {loadingStructure && (
                <div className="flex items-center gap-2 text-xs text-[#6A00F4] font-medium py-1">
                  <Spinner />
                  <span>Loading employee salary structure...</span>
                </div>
              )}

              {employeeSalaryStructure && (
                <div className="p-3 bg-purple-50/60 border border-purple-100 rounded-xl space-y-1.5 text-xs">
                  <div className="flex justify-between items-center text-slate-700 font-semibold border-b border-purple-100 pb-1">
                    <span>Configured Salary Structure</span>
                    <span className="text-[10px] text-purple-700 bg-purple-100/70 px-2 py-0.5 rounded-full font-medium">Active</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-slate-600">
                    <div>Base Salary: <span className="font-semibold text-slate-900">₹{Number(employeeSalaryStructure.basicSalary || 0).toLocaleString('en-IN')}</span></div>
                    <div>HRA: <span className="font-semibold text-slate-900">₹{Number(employeeSalaryStructure.hra || 0).toLocaleString('en-IN')}</span></div>
                    <div>Special Allowance: <span className="font-semibold text-slate-900">₹{Number(employeeSalaryStructure.specialAllowance || 0).toLocaleString('en-IN')}</span></div>
                    <div>Statutory Deductions (EPF/PT/TDS): <span className="font-semibold text-rose-600">-₹{(Number(employeeSalaryStructure.epfDeduction || 0) + Number(employeeSalaryStructure.profTaxDeduction || 0) + Number(employeeSalaryStructure.tdsDeduction || 0)).toLocaleString('en-IN')}</span></div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <CustomSelect
                  label="Month"
                  required
                  value={String(generateForm.month)}
                  onChange={(val) => setGenerateForm({ ...generateForm, month: Number(val) })}
                  options={MONTH_NAMES.map((name, idx) => ({
                    value: String(idx + 1),
                    label: name
                  }))}
                />
                <CustomSelect
                  label="Year"
                  required
                  value={String(generateForm.year)}
                  onChange={(val) => setGenerateForm({ ...generateForm, year: Number(val) })}
                  options={[2024, 2025, 2026, 2027].map((yr) => ({
                    value: String(yr),
                    label: String(yr)
                  }))}
                />
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Basic Salary (₹) <span className="text-slate-400 font-normal">(Optional - auto from structure)</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Auto-calculated from salary structure or defaults"
                    value={generateForm.basicSalary}
                    onChange={(e) => setGenerateForm({ ...generateForm, basicSalary: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Performance Bonus (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={generateForm.bonus}
                    onChange={(e) => setGenerateForm({ ...generateForm, bonus: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ad-hoc Deductions (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={generateForm.deductions}
                    onChange={(e) => setGenerateForm({ ...generateForm, deductions: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowGenerateModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={generateMutation.isPending}
                  className="px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50 transition-colors"
                >
                  {generateMutation.isPending ? 'Generating...' : 'Calculate & Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Disburse Modal */}
      {showPayModal && selectedPayroll && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900 mb-1">Record Salary Disbursement</h3>
            <p className="text-xs text-slate-500 mb-4">
              Disburse <span className="font-bold text-slate-900">₹{Number(selectedPayroll.netSalary || 0).toLocaleString('en-IN')}</span> to{' '}
              {selectedPayroll.employee?.user?.firstName} {selectedPayroll.employee?.user?.lastName}.
            </p>

            <form onSubmit={handleDisbursePayment} className="space-y-4">
              <CustomSelect
                label="Payment Method"
                required
                value={paymentData.paymentMethod}
                onChange={(val) => setPaymentData({ ...paymentData, paymentMethod: val })}
                options={[
                  { value: 'BANK_TRANSFER', label: 'Direct Bank Transfer (NEFT/RTGS)' },
                  { value: 'UPI', label: 'UPI Corporate Transfer' },
                  { value: 'CHEQUE', label: 'Company Cheque' },
                  { value: 'CASH', label: 'Cash Voucher' }
                ]}
              />

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Transaction Ref / UTR *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. UTR-20261110-88492"
                  value={paymentData.paymentReference}
                  onChange={(e) => setPaymentData({ ...paymentData, paymentReference: e.target.value })}
                  className="w-full px-3.5 h-[42px] text-xs border border-slate-200/90 rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                />
              </div>

              <DatePicker
                label="Payment Date"
                required
                value={paymentData.paymentDate}
                onChange={(val) => setPaymentData({ ...paymentData, paymentDate: val })}
              />

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowPayModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateStatusMutation.isPending}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50 transition-colors"
                >
                  {updateStatusMutation.isPending ? 'Recording...' : 'Confirm Disbursement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
