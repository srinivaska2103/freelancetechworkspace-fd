'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  IndianRupee, 
  Search, 
  Edit3, 
  Building2, 
  User, 
  CheckCircle2, 
  AlertCircle,
  TrendingUp,
  Percent,
  Receipt
} from 'lucide-react';
import { hrmService } from '@/features/hrm/services/hrm.service';
import { employeeService } from '@/features/employees/services/employee.service';
import { Spinner } from '@/components/common/Feedback';
import { DatePicker } from '@/components/ui/DatePicker';

export default function SalaryStructuresPage() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    basicSalary: 0,
    hra: 0,
    specialAllowance: 0,
    otherAllowances: 0,
    epfDeduction: 0,
    profTaxDeduction: 200,
    tdsDeduction: 0,
    effectiveFrom: new Date().toISOString().split('T')[0]
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const { data: employeesData, isLoading: isEmployeesLoading } = useQuery({
    queryKey: ['employees-for-salary'],
    queryFn: () => employeeService.getEmployees({ limit: 100 })
  });

  const { data: structuresData, isLoading: isStructuresLoading } = useQuery({
    queryKey: ['salary-structures-list'],
    queryFn: () => hrmService.listSalaryStructures()
  });

  const employees = Array.isArray(employeesData?.data)
    ? employeesData.data
    : Array.isArray(employeesData)
    ? employeesData
    : employeesData?.data?.employees || [];

  const rawStructures = structuresData?.data || structuresData;
  const structures = Array.isArray(rawStructures) ? rawStructures : [];

  // Map employeeId -> structure
  const structureMap = {};
  structures.forEach((st) => {
    if (st.employeeId) structureMap[st.employeeId] = st;
  });

  const openSalaryModal = async (emp) => {
    setSelectedEmp(emp);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const existing = await hrmService.getSalaryStructure(emp.id);
      if (existing) {
        setFormData({
          basicSalary: Number(existing.basicSalary) || 0,
          hra: Number(existing.hra) || 0,
          specialAllowance: Number(existing.specialAllowance) || 0,
          otherAllowances: Number(existing.otherAllowances) || 0,
          epfDeduction: Number(existing.epfDeduction) || 0,
          profTaxDeduction: Number(existing.profTaxDeduction) || 200,
          tdsDeduction: Number(existing.tdsDeduction) || 0,
          effectiveFrom: existing.effectiveFrom ? new Date(existing.effectiveFrom).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
        });
      } else {
        // Default base salary from profile if present
        const base = Number(emp.baseSalary) || 40000;
        setFormData({
          basicSalary: Math.round(base * 0.5),
          hra: Math.round(base * 0.25),
          specialAllowance: Math.round(base * 0.25),
          otherAllowances: 0,
          epfDeduction: 1800,
          profTaxDeduction: 200,
          tdsDeduction: 0,
          effectiveFrom: new Date().toISOString().split('T')[0]
        });
      }
    } catch {
      const base = Number(emp.baseSalary) || 40000;
      setFormData({
        basicSalary: Math.round(base * 0.5),
        hra: Math.round(base * 0.25),
        specialAllowance: Math.round(base * 0.25),
        otherAllowances: 0,
        epfDeduction: 1800,
        profTaxDeduction: 200,
        tdsDeduction: 0,
        effectiveFrom: new Date().toISOString().split('T')[0]
      });
    }
    setShowModal(true);
  };

  const upsertMutation = useMutation({
    mutationFn: (data) => hrmService.upsertSalaryStructure(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['employees-for-salary']);
      queryClient.invalidateQueries(['salary-structures-list']);
      setSuccessMsg('Salary structure updated successfully!');
      setTimeout(() => {
        setShowModal(false);
      }, 900);
    },
    onError: (err) => {
      setErrorMsg(err.response?.data?.message || err.message || 'Failed to update salary structure');
    }
  });

  const grossEarnings = (Number(formData.basicSalary) || 0) + 
    (Number(formData.hra) || 0) + 
    (Number(formData.specialAllowance) || 0) + 
    (Number(formData.otherAllowances) || 0);

  const totalDeductions = (Number(formData.epfDeduction) || 0) + 
    (Number(formData.profTaxDeduction) || 0) + 
    (Number(formData.tdsDeduction) || 0);

  const netTakeHome = Math.max(0, grossEarnings - totalDeductions);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedEmp) return;
    upsertMutation.mutate({
      employeeId: selectedEmp.id,
      basicSalary: Number(formData.basicSalary),
      hra: Number(formData.hra),
      specialAllowance: Number(formData.specialAllowance),
      otherAllowances: Number(formData.otherAllowances),
      epfDeduction: Number(formData.epfDeduction),
      profTaxDeduction: Number(formData.profTaxDeduction),
      tdsDeduction: Number(formData.tdsDeduction),
      effectiveFrom: formData.effectiveFrom
    });
  };

  const filteredEmployees = employees.filter((emp) => {
    const term = searchTerm.toLowerCase();
    const name = `${emp.user?.firstName || ''} ${emp.user?.lastName || ''}`.toLowerCase();
    const code = (emp.employeeCode || '').toLowerCase();
    const dept = (emp.department?.name || '').toLowerCase();
    return name.includes(term) || code.includes(term) || dept.includes(term);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Salary Structures & CTC Components</h1>
          <p className="text-xs text-slate-500 mt-1">Configure employee basic pay, HRA, special allowances, EPF, and statutory tax deductions.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search employee..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 rounded-xl bg-white focus:outline-hidden focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {isEmployeesLoading ? (
        <div className="flex justify-center p-12">
          <Spinner />
        </div>
      ) : filteredEmployees.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <IndianRupee className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-800">No Employees Found</h3>
          <p className="text-xs text-slate-500 mt-1">Make sure you have active employees enrolled in the system.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-5 py-3">Employee</th>
                  <th className="px-5 py-3">Department & Role</th>
                  <th className="px-5 py-3 text-right">Base Salary (CTC)</th>
                  <th className="px-5 py-3 text-center">Effective From</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.map((emp) => {
                  const name = `${emp.user?.firstName || ''} ${emp.user?.lastName || ''}`.trim() || 'Employee';
                  const st = structureMap[emp.id];
                  const ctc = st
                    ? (Number(st.basicSalary) || 0) + (Number(st.hra) || 0) + (Number(st.specialAllowance) || 0) + (Number(st.otherAllowances) || 0)
                    : Number(emp.baseSalary || 0);

                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 text-[#5400C7] flex items-center justify-center font-bold text-xs uppercase">
                            {name.slice(0, 2)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{name}</div>
                            <div className="text-[11px] text-slate-400">{emp.employeeCode || 'EMP-N/A'} • {emp.user?.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-800">{emp.department?.name || 'General Operations'}</div>
                        <div className="text-[11px] text-slate-400">{emp.designation?.title || 'Staff Specialist'}</div>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span className={`font-bold ${ctc > 0 ? 'text-slate-900' : 'text-slate-400'}`}>
                          ₹{ctc.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {st ? `Basic: ₹${Number(st.basicSalary || 0).toLocaleString('en-IN')}` : 'Not configured'}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-center">
                        <span className="text-slate-600 font-medium">
                          {st?.effectiveFrom
                            ? new Date(st.effectiveFrom).toLocaleDateString('en-IN')
                            : emp.dateOfJoining
                            ? new Date(emp.dateOfJoining).toLocaleDateString('en-IN')
                            : 'Current FY'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openSalaryModal(emp)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F2EAFE] text-[#6A00F4] hover:bg-[#E9D5FF] rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{st ? 'Edit Structure' : 'Configure Structure'}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Salary Structure Configuration Modal */}
      {showModal && selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-xl border border-slate-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Salary Breakdown & Allowances</h3>
                <p className="text-xs text-slate-500">
                  {selectedEmp.user?.firstName} {selectedEmp.user?.lastName} ({selectedEmp.employeeCode || 'EMP'})
                </p>
              </div>
              <div className="text-right">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Net Monthly Take-Home</span>
                <div className="text-lg font-extrabold text-emerald-600">
                  ₹{netTakeHome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[#6A00F4]" />
                  Monthly Earnings & Allowances (Gross: ₹{grossEarnings.toLocaleString('en-IN')})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Basic Salary (₹) *</label>
                    <input
                      type="number"
                      required
                      value={formData.basicSalary}
                      onChange={(e) => setFormData({ ...formData, basicSalary: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">House Rent Allowance (HRA) (₹)</label>
                    <input
                      type="number"
                      value={formData.hra}
                      onChange={(e) => setFormData({ ...formData, hra: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Special Allowance (₹)</label>
                    <input
                      type="number"
                      value={formData.specialAllowance}
                      onChange={(e) => setFormData({ ...formData, specialAllowance: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Other Allowances / Conveyance (₹)</label>
                    <input
                      type="number"
                      value={formData.otherAllowances}
                      onChange={(e) => setFormData({ ...formData, otherAllowances: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Percent className="w-3.5 h-3.5 text-rose-600" />
                  Statutory Deductions (Total: ₹{totalDeductions.toLocaleString('en-IN')})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">EPF Employee Contribution (₹)</label>
                    <input
                      type="number"
                      value={formData.epfDeduction}
                      onChange={(e) => setFormData({ ...formData, epfDeduction: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Professional Tax (PT) (₹)</label>
                    <input
                      type="number"
                      value={formData.profTaxDeduction}
                      onChange={(e) => setFormData({ ...formData, profTaxDeduction: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">TDS / Income Tax (₹)</label>
                    <input
                      type="number"
                      value={formData.tdsDeduction}
                      onChange={(e) => setFormData({ ...formData, tdsDeduction: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-xs border border-slate-200 bg-white rounded-xl focus:ring-2 focus:ring-[#6A00F4]/20 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <DatePicker
                  label="Effective Date"
                  required
                  value={formData.effectiveFrom}
                  onChange={(val) => setFormData({ ...formData, effectiveFrom: val })}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-xs hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={upsertMutation.isPending}
                  className="px-4 py-2 bg-[#6A00F4] hover:bg-[#5400C7] text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50 transition-colors"
                >
                  {upsertMutation.isPending ? 'Saving Structure...' : 'Save Salary Structure'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

