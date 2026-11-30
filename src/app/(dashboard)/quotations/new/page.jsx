'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useCrm } from '@/features/crm/hooks/useCrm';
import { useQuotations } from '@/features/quotations/hooks/useQuotations';
import Link from 'next/link';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  Plus,
  Trash2,
  ArrowLeft,
  FileText,
  IndianRupee,
  Calculator,
  Save,
  CheckCircle2
} from 'lucide-react';

export default function NewQuotationPage() {
  const router = useRouter();
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname);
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
    : 'ceo';

  const quotationsListUrl = companySlug
    ? `/${companySlug}/${roleBase}/quotations`
    : `/${roleBase}/quotations`;

  const { clients, leads } = useCrm();
  const { createQuotation, isCreating } = useQuotations();

  const [targetType, setTargetType] = useState('client'); // 'client' | 'lead'
  const [clientId, setClientId] = useState('');
  const [leadId, setLeadId] = useState('');
  const [validDays, setValidDays] = useState(30);
  const [terms, setTerms] = useState('Payment terms: 50% mobilization advance upon agreement signing, 50% on final handover.');
  const [notes, setNotes] = useState('');

  // Line items
  const [items, setItems] = useState([
    {
      description: 'Enterprise Custom Software Development (Sprint Architecture)',
      quantity: 1,
      unitPrice: 100000
    }
  ]);

  // Discounts & Tax rates
  const [discountRate, setDiscountRate] = useState(0);
  const [taxRate, setTaxRate] = useState(18); // Default GST 18%

  // Calculations preview
  const subtotal = items.reduce((acc, it) => acc + (parseInt(it.quantity, 10) || 1) * (parseFloat(it.unitPrice) || 0), 0);
  const discountAmount = (subtotal * (parseFloat(discountRate) || 0)) / 100;
  const taxableAmount = Math.max(subtotal - discountAmount, 0);
  const taxAmount = (taxableAmount * (parseFloat(taxRate) || 0)) / 100;
  const grandTotal = taxableAmount + taxAmount;

  const handleAddItem = () => {
    setItems([...items, { description: '', quantity: 1, unitPrice: 0 }]);
  };

  const handleRemoveItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (targetType === 'client' && !clientId) {
      alert('Please select a client account.');
      return;
    }
    if (targetType === 'lead' && !leadId) {
      alert('Please select a CRM lead.');
      return;
    }
    if (items.some((it) => !it.description.trim() || it.unitPrice <= 0)) {
      alert('Please ensure all line items have descriptions and valid unit prices.');
      return;
    }

    try {
      await createQuotation({
        clientId: targetType === 'client' ? clientId : undefined,
        leadId: targetType === 'lead' ? leadId : undefined,
        items,
        discountRate: parseFloat(discountRate) || 0,
        taxRate: parseFloat(taxRate) || 18,
        validDays: parseInt(validDays, 10) || 30,
        terms,
        notes
      });

      router.push(quotationsListUrl);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create quotation');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">Create New Quotation</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Draft an authoritative proposal with automatic GST calculation and PDF generation.
          </p>
        </div>
        <Link
          href={quotationsListUrl}
          className="text-xs font-semibold text-[#64748B] hover:text-[#111827] flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Quotations</span>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        {/* Recipient Details */}
        <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#111827]">Quotation Information &amp; Recipient</h2>

          <div className="flex items-center gap-4 border-b border-[#E2E8F0] pb-3">
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#111827]">
              <input
                type="radio"
                name="targetType"
                checked={targetType === 'client'}
                onChange={() => setTargetType('client')}
                className="w-4 h-4 text-[#2563EB]"
              />
              <span>Existing Client</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#111827]">
              <input
                type="radio"
                name="targetType"
                checked={targetType === 'lead'}
                onChange={() => setTargetType('lead')}
                className="w-4 h-4 text-[#2563EB]"
              />
              <span>CRM Lead</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {targetType === 'client' ? (
              <div>
                <CustomSelect
                  label="Select Client *"
                  value={clientId}
                  onChange={(val) => setClientId(val)}
                  placeholder="-- Choose Client --"
                  searchable
                  options={clients.map((c) => ({
                    value: c.id,
                    label: `${c.companyName} (${c.clientCode})`
                  }))}
                />
              </div>
            ) : (
              <div>
                <CustomSelect
                  label="Select CRM Lead *"
                  value={leadId}
                  onChange={(val) => setLeadId(val)}
                  placeholder="-- Choose Lead --"
                  searchable
                  options={leads.map((l) => ({
                    value: l.id,
                    label: `${l.title} (${l.contactName})`
                  }))}
                />
              </div>
            )}

            <div>
              <label className="block font-semibold text-[#111827] mb-1">Validity (Days)</label>
              <input
                type="number"
                min="1"
                max="180"
                value={validDays}
                onChange={(e) => setValidDays(e.target.value)}
                className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
              />
            </div>
          </div>
        </div>

        {/* Itemized Services Table */}
        <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111827]">Itemized Deliverables &amp; Pricing</h2>
            <button
              type="button"
              onClick={handleAddItem}
              className="text-xs font-semibold text-[#2563EB] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Line Item</span>
            </button>
          </div>

          <div className="space-y-3">
            {items.map((it, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 gap-2.5 items-center p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]"
              >
                <div className="col-span-12 sm:col-span-6">
                  <label className="block text-[10px] font-medium text-[#64748B] mb-0.5">
                    Service Description
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Next.js 15 Fullstack Portal Architecture"
                    value={it.description}
                    onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                    className="w-full p-2 rounded-[8px] border border-[#E2E8F0] bg-white text-[#111827]"
                  />
                </div>

                <div className="col-span-4 sm:col-span-2">
                  <label className="block text-[10px] font-medium text-[#64748B] mb-0.5">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={it.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    className="w-full p-2 rounded-[8px] border border-[#E2E8F0] bg-white text-[#111827]"
                  />
                </div>

                <div className="col-span-5 sm:col-span-3">
                  <label className="block text-[10px] font-medium text-[#64748B] mb-0.5">Unit Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={it.unitPrice}
                    onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                    className="w-full p-2 rounded-[8px] border border-[#E2E8F0] bg-white text-[#111827]"
                  />
                </div>

                <div className="col-span-3 sm:col-span-1 text-right pt-4">
                  <button
                    type="button"
                    disabled={items.length === 1}
                    onClick={() => handleRemoveItem(idx)}
                    className="text-[#94A3B8] hover:text-rose-600 disabled:opacity-20 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Discounts and Financial Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#E2E8F0]">
            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-[#111827] mb-1">Volume Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={discountRate}
                  onChange={(e) => setDiscountRate(e.target.value)}
                  className="w-full p-2 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#111827] mb-1">Applicable GST Tax Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="28"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  className="w-full p-2 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
                />
              </div>
            </div>

            <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-2 font-mono">
              <div className="flex justify-between text-[#64748B]">
                <span>Items Subtotal:</span>
                <span>₹ {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Discount ({discountRate}%):</span>
                <span>- ₹ {discountAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>Taxable Amount:</span>
                <span>₹ {taxableAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-[#64748B]">
                <span>GST Tax ({taxRate}%):</span>
                <span>+ ₹ {taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm text-[#111827] pt-2 border-t border-[#E2E8F0]">
                <span>Grand Total:</span>
                <span>₹ {grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Commercial Terms & Notes */}
        <div className="p-5 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-[#111827]">Terms &amp; Internal Notes</h2>

          <div>
            <label className="block font-semibold text-[#111827] mb-1">Payment &amp; Handover Terms</label>
            <textarea
              rows={2}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#111827] mb-1">Internal Notes (Optional)</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Internal pricing rationale or client preferences..."
              className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
            />
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/quotations"
            className="px-4 py-2.5 rounded-[10px] border border-[#E2E8F0] text-[#64748B] hover:text-[#111827] font-semibold"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isCreating}
            className="px-6 py-2.5 rounded-[10px] bg-[#2563EB] hover:bg-[#5400C7] text-white font-semibold flex items-center gap-2 shadow-md shadow-[#6A00F4]/20 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isCreating ? 'Saving...' : 'Create & Generate Quotation PDF'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

