'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import { useAccountingMutations } from '@/features/accounting/hooks/useAccounting';
import api from '@/services/api';
import {
  CreditCard,
  Building2,
  Calendar,
  Upload,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';
import Link from 'next/link';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';

export default function AddExpensePage() {
  const router = useRouter();
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const isFinance = pathname?.includes('/finance');
  const isHr = pathname?.includes('/hr');
  const isPm = pathname?.includes('/project-manager');
  const isTeamLeader = pathname?.includes('/team-leader');

  const roleBase = isCeo
    ? 'ceo'
    : isAdmin
    ? 'admin'
    : isFinance
    ? 'finance'
    : isHr
    ? 'hr'
    : isPm
    ? 'project-manager'
    : isTeamLeader
    ? 'team-leader'
    : 'finance';

  const expensesListUrl = `/${companySlug}/${roleBase}/expenses`;

  const { createExpenseMutation } = useAccountingMutations();

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Software & Subscriptions');
  const [vendorName, setVendorName] = useState('');
  const [vendorGstin, setVendorGstin] = useState('');
  const [amount, setAmount] = useState('');
  const [gstRate, setGstRate] = useState(18);
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
  const [paymentRef, setPaymentRef] = useState('');
  const [projectId, setProjectId] = useState('');
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [receiptFile, setReceiptFile] = useState(null);

  useEffect(() => {
    async function loadProjects() {
      try {
        const res = await api.get('/projects?limit=100');
        setProjects(res.data?.data?.projects || res.data?.data || []);
      } catch (err) {
        console.error('Failed to load projects:', err);
      } finally {
        setLoadingProjects(false);
      }
    }
    loadProjects();
  }, []);

  // Calculated GST
  const baseAmt = parseFloat(amount) || 0;
  const gRate = parseFloat(gstRate) || 0;
  const calculatedGst = (baseAmt * gRate) / 100;
  const totalAmount = baseAmt + calculatedGst;

  const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Please enter an expense title.');
      return;
    }
    if (!baseAmt || baseAmt <= 0) {
      alert('Please enter a valid amount greater than zero.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      if (description) formData.append('description', description.trim());
      formData.append('category', category);
      if (vendorName) formData.append('vendorName', vendorName.trim());
      if (vendorGstin) formData.append('vendorGstin', vendorGstin.trim());
      formData.append('amount', baseAmt.toString());
      formData.append('gstRate', gRate.toString());
      formData.append('paymentMethod', paymentMethod);
      if (paymentRef) formData.append('paymentRef', paymentRef.trim());
      if (projectId) formData.append('projectId', projectId);
      formData.append('expenseDate', expenseDate);
      if (receiptFile) formData.append('receipt', receiptFile);

      await createExpenseMutation.mutateAsync(formData);
      router.push(expensesListUrl);
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to submit expense.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={expensesListUrl}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Record Corporate Expense
            </h1>
            <p className="text-xs text-slate-500">
              Submit company expenditure for manager review, tax compliance, and project allocation.
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={createExpenseMutation.isPending}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition cursor-pointer"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Submit for Approval</span>
        </button>
      </div>

      {/* Main Form Fields */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#6A00F4]" />
          <span>Expense Information</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Expense Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. AWS Cloud Infrastructure Hosting November 2026"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <CustomSelect
              label="Category *"
              value={category}
              onChange={(val) => setCategory(val)}
              options={[
                { value: 'Salaries', label: 'Salaries' },
                { value: 'Office Rent', label: 'Office Rent' },
                { value: 'Internet & Utilities', label: 'Internet & Utilities' },
                { value: 'Software & Subscriptions', label: 'Software & Subscriptions' },
                { value: 'Hosting & Server', label: 'Hosting & Server' },
                { value: 'Marketing & Advertising', label: 'Marketing & Advertising' },
                { value: 'Hardware & Equipment', label: 'Hardware & Equipment' },
                { value: 'Travel & Lodging', label: 'Travel & Lodging' },
                { value: 'Professional Services', label: 'Professional Services' },
                { value: 'Maintenance', label: 'Maintenance' },
                { value: 'Other', label: 'Other' }
              ]}
            />
          </div>

          <div>
            <DatePicker
              label="Expense Date *"
              value={expenseDate}
              onChange={(val) => setExpenseDate(val)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Vendor Name
            </label>
            <input
              type="text"
              value={vendorName}
              onChange={(e) => setVendorName(e.target.value)}
              placeholder="e.g. Amazon Web Services India Pvt Ltd"
              className="w-full h-[44px] px-3.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Vendor GSTIN
            </label>
            <input
              type="text"
              value={vendorGstin}
              onChange={(e) => setVendorGstin(e.target.value)}
              placeholder="e.g. 29AAAAA0000A1Z5"
              className="w-full h-[44px] px-3.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <CustomSelect
              label="Project Attribution (Optional)"
              value={projectId}
              onChange={(val) => setProjectId(val)}
              placeholder="-- General Corporate Overhead --"
              searchable
              options={[
                { value: '', label: '-- General Corporate Overhead --' },
                ...projects.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.projectCode})`
                }))
              ]}
            />
          </div>

          <div>
            <CustomSelect
              label="Payment Method *"
              value={paymentMethod}
              onChange={(val) => setPaymentMethod(val)}
              options={[
                { value: 'BANK_TRANSFER', label: 'Bank Transfer (NEFT/RTGS/IMPS)' },
                { value: 'UPI', label: 'UPI' },
                { value: 'CARD', label: 'Corporate Credit/Debit Card' },
                { value: 'CHEQUE', label: 'Cheque' },
                { value: 'CASH', label: 'Petty Cash' }
              ]}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Transaction / Reference Number
            </label>
            <input
              type="text"
              value={paymentRef}
              onChange={(e) => setPaymentRef(e.target.value)}
              placeholder="e.g. UTR / Transaction ID / Invoice reference"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
      </div>

      {/* Financial Amounts & Receipt Upload */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Amount Before Tax (₹) *
            </label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 25000"
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-semibold"
            />
          </div>

          <div>
            <CustomSelect
              label="GST Rate (%)"
              value={String(gstRate)}
              onChange={(val) => setGstRate(Number(val))}
              options={[
                { value: '0', label: '0% (Zero Tax / Exempt)' },
                { value: '5', label: '5%' },
                { value: '12', label: '12%' },
                { value: '18', label: '18% (Standard Services)' },
                { value: '28', label: '28%' }
              ]}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Receipt / Tax Invoice Attachment
            </label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#F2EAFE] file:text-[#5400C7] hover:file:bg-blue-100 cursor-pointer"
            />
          </div>
        </div>

        {/* Real-time Calculation Panel */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2 text-xs flex flex-col justify-center">
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Taxable Outflow:</span>
            <span className="font-semibold text-slate-900 dark:text-white">{formatINR(baseAmt)}</span>
          </div>
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>GST Amount ({gRate}%):</span>
            <span className="font-semibold text-slate-900 dark:text-white">{formatINR(calculatedGst)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
            <span>Total Expense Disbursal:</span>
            <span className="text-[#6A00F4]">{formatINR(totalAmount)}</span>
          </div>
          <p className="text-[11px] text-slate-400 pt-1">
            Note: All corporate expenses undergo managerial audit before inclusion in finalized balance reports.
          </p>
        </div>
      </div>
    </form>
  );
}

