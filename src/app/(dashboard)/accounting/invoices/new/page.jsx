'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import { useAccountingMutations } from '@/features/accounting/hooks/useAccounting';
import api from '@/services/api';
import {
  Receipt,
  Plus,
  Trash2,
  Building2,
  Calendar,
  Percent,
  CheckCircle2,
  ArrowLeft,
  RefreshCw,
  FileText
} from 'lucide-react';
import Link from 'next/link';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';

export default function CreateInvoicePage() {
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

  const invoicesListUrl = `/${companySlug}/${roleBase}/invoices`;

  const { createInvoiceMutation } = useAccountingMutations();

  // Reference data
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Form state
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [placeOfSupply, setPlaceOfSupply] = useState('Within State (Telangana - 36)');
  const [billingAddress, setBillingAddress] = useState('');
  const [clientGstin, setClientGstin] = useState('');
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [discountRate, setDiscountRate] = useState(0);
  const [taxRate, setTaxRate] = useState(18);
  const [terms, setTerms] = useState('Payment due within 15 calendar days from invoice date.');
  const [notes, setNotes] = useState('');
  const [issueImmediately, setIssueImmediately] = useState(false);

  // Line items
  const [items, setItems] = useState([
    {
      description: 'Enterprise Software Engineering Services',
      hsnSac: '998314',
      quantity: 1,
      unit: 'hrs',
      unitPrice: 50000,
      discount: 0
    }
  ]);

  // Load clients and projects
  useEffect(() => {
    async function loadRefs() {
      try {
        const [cRes, pRes] = await Promise.all([
          api.get('/clients?limit=100'),
          api.get('/projects?limit=100')
        ]);
        setClients(cRes.data?.data?.clients || cRes.data?.data || []);
        setProjects(pRes.data?.data?.projects || pRes.data?.data || []);
      } catch (err) {
        console.error('Failed to load clients/projects:', err);
      } finally {
        setLoadingData(false);
      }
    }
    loadRefs();
  }, []);

  // When client changes, auto-fill address & gstin
  const handleClientSelect = (clientId) => {
    setSelectedClientId(clientId);
    const client = clients.find((c) => c.id === clientId);
    if (client) {
      setBillingAddress(
        [client.address, client.city, client.state, client.postalCode].filter(Boolean).join(', ')
      );
      setClientGstin(client.taxNumber || '');
    }
  };

  // Calculations
  const isInterState = placeOfSupply.toLowerCase().includes('inter-state');
  let subtotal = 0;
  items.forEach((item) => {
    const q = parseInt(item.quantity, 10) || 0;
    const u = parseFloat(item.unitPrice) || 0;
    const d = parseFloat(item.discount) || 0;
    subtotal += Math.max(0, q * u - d);
  });

  const discAmount = (subtotal * (parseFloat(discountRate) || 0)) / 100;
  const taxableAmount = Math.max(0, subtotal - discAmount);
  const totalTax = (taxableAmount * (parseFloat(taxRate) || 0)) / 100;
  const cgst = isInterState ? 0 : totalTax / 2;
  const sgst = isInterState ? 0 : totalTax / 2;
  const igst = isInterState ? totalTax : 0;
  const grandTotal = taxableAmount + totalTax;

  const formatINR = (val) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val || 0);

  // Line item handlers
  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        description: '',
        hsnSac: '998314',
        quantity: 1,
        unit: 'unit',
        unitPrice: 0,
        discount: 0
      }
    ]);
  };

  const removeItem = (index) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedClientId) {
      alert('Please select a client.');
      return;
    }

    try {
      await createInvoiceMutation.mutateAsync({
        clientId: selectedClientId,
        projectId: selectedProjectId || undefined,
        items,
        discountRate: parseFloat(discountRate) || 0,
        taxRate: parseFloat(taxRate) || 18,
        dueDate,
        placeOfSupply,
        billingAddress,
        clientGstin,
        terms,
        notes,
        issueImmediately
      });

      router.push(invoicesListUrl);
    } catch (err) {
      alert(err.response?.data?.message || err.message || 'Failed to create invoice.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href={invoicesListUrl}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Create GST Tax Invoice
            </h1>
            <p className="text-xs text-slate-500">
              Prepare tax-compliant client billing with automatic HSN/SAC, GST calculation, and PDF generator.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={createInvoiceMutation.isPending}
            onClick={() => setIssueImmediately(false)}
            className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-700 transition"
          >
            Save Draft
          </button>
          <button
            type="submit"
            disabled={createInvoiceMutation.isPending}
            onClick={() => setIssueImmediately(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white shadow-md shadow-[#6A00F4]/20 transition"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Issue & Send</span>
          </button>
        </div>
      </div>

      {/* Client & Project Selection Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#6A00F4]" />
          <span>Client & Project Association</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <CustomSelect
              label="Select Client *"
              value={selectedClientId}
              onChange={(val) => handleClientSelect(val)}
              placeholder="-- Choose Client --"
              searchable
              options={clients.map((c) => ({
                value: c.id,
                label: `${c.companyName} (${c.clientCode})`
              }))}
            />
          </div>

          <div>
            <CustomSelect
              label="Related Project (Optional)"
              value={selectedProjectId}
              onChange={(val) => setSelectedProjectId(val)}
              placeholder="-- No Project Attribution --"
              searchable
              options={[
                { value: '', label: '-- No Project Attribution --' },
                ...projects.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.projectCode})`
                }))
              ]}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Client GSTIN
            </label>
            <input
              type="text"
              value={clientGstin}
              onChange={(e) => setClientGstin(e.target.value)}
              placeholder="e.g. 36AAAAA0000A1Z5"
              className="w-full h-[44px] px-3.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <CustomSelect
              label="Place of Supply *"
              value={placeOfSupply}
              onChange={(val) => setPlaceOfSupply(val)}
              options={[
                { value: 'Within State (Telangana - 36)', label: 'Within State (CGST + SGST)' },
                { value: 'Inter-State (Outside Telangana)', label: 'Inter-State (IGST)' }
              ]}
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Client Billing Address
            </label>
            <textarea
              rows={2}
              value={billingAddress}
              onChange={(e) => setBillingAddress(e.target.value)}
              placeholder="Enter client billing street address..."
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>
      </div>

      {/* Invoice Meta Dates */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <DatePicker
            label="Invoice Date"
            disabled
            value={new Date().toISOString().split('T')[0]}
            onChange={() => {}}
          />
        </div>

        <div>
          <DatePicker
            label="Due Date *"
            required
            value={dueDate}
            onChange={(val) => setDueDate(val)}
          />
        </div>
      </div>

      {/* Line Items Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Billable Line Items</h2>
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#F2EAFE] text-[#6A00F4] hover:bg-[#E9D5FF] transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Item</span>
          </button>
        </div>

        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 grid grid-cols-12 gap-3 items-end"
            >
              <div className="col-span-12 sm:col-span-4">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Description</label>
                <input
                  type="text"
                  required
                  value={item.description}
                  onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                  placeholder="Item / Service description"
                  className="w-full p-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="col-span-6 sm:col-span-2">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">HSN/SAC</label>
                <input
                  type="text"
                  value={item.hsnSac}
                  onChange={(e) => handleItemChange(idx, 'hsnSac', e.target.value)}
                  placeholder="998314"
                  className="w-full p-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="col-span-3 sm:col-span-1">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Qty</label>
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                  className="w-full p-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="col-span-3 sm:col-span-2">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Unit Price (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                  className="w-full p-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="col-span-6 sm:col-span-2">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">Line Total</label>
                <div className="p-2 text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg">
                  {formatINR((item.quantity || 1) * (item.unitPrice || 0))}
                </div>
              </div>

              <div className="col-span-6 sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  disabled={items.length <= 1}
                  className="p-2 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Calculations & Summary */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Discount Rate (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={discountRate}
                onChange={(e) => setDiscountRate(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <CustomSelect
                label="GST Rate (%)"
                value={String(taxRate)}
                onChange={(val) => setTaxRate(Number(val))}
                options={[
                  { value: '0', label: '0% (Zero-rated / Exempt)' },
                  { value: '5', label: '5% GST' },
                  { value: '12', label: '12% GST' },
                  { value: '18', label: '18% GST (Standard)' },
                  { value: '28', label: '28% GST' }
                ]}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Payment Terms & Remittance
            </label>
            <textarea
              rows={2}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Financial Breakdown */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Subtotal:</span>
            <span className="font-semibold text-slate-900 dark:text-white">{formatINR(subtotal)}</span>
          </div>

          {discAmount > 0 && (
            <div className="flex justify-between text-amber-600">
              <span>Discount ({discountRate}%):</span>
              <span>- {formatINR(discAmount)}</span>
            </div>
          )}

          <div className="flex justify-between text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700">
            <span>Taxable Amount:</span>
            <span className="font-semibold text-slate-900 dark:text-white">{formatINR(taxableAmount)}</span>
          </div>

          {!isInterState ? (
            <>
              <div className="flex justify-between text-slate-500">
                <span>CGST ({taxRate / 2}%):</span>
                <span>{formatINR(cgst)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>SGST ({taxRate / 2}%):</span>
                <span>{formatINR(sgst)}</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between text-slate-500">
              <span>IGST ({taxRate}%):</span>
              <span>{formatINR(igst)}</span>
            </div>
          )}

          <div className="flex justify-between text-sm font-bold text-[#6A00F4] pt-2 border-t border-slate-200 dark:border-slate-700">
            <span>Total Invoice Amount:</span>
            <span>{formatINR(grandTotal)}</span>
          </div>
        </div>
      </div>
    </form>
  );
}

