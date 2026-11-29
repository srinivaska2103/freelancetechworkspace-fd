'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCrm } from '@/features/crm/hooks/useCrm';
import { useQuotations } from '@/features/quotations/hooks/useQuotations';
import { useOnboarding } from '@/features/onboarding/hooks/useOnboarding';
import Link from 'next/link';
import { DatePicker } from '@/components/ui/DatePicker';
import { CustomSelect } from '@/components/ui/CustomSelect';
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Building2,
  FileText,
  IndianRupee,
  Upload,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

const SERVICES_LIST = [
  'Website Development',
  'E-commerce Development',
  'Mobile App Development',
  'Custom Software Development',
  'UI/UX Architecture & Prototyping',
  'Search Engine Optimization (SEO)',
  'Performance Marketing & Ads',
  'Social Media & Growth Management',
  'Brand Building & Corporate Identity'
];

export default function NewOnboardingWizardPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  // Data sources
  const { clients, employees } = useCrm();
  const { quotations } = useQuotations({ limit: 100 });
  const { createOnboarding, uploadAgreement, collectRequirements, isCreating } = useOnboarding();

  // Wizard state
  const [formData, setFormData] = useState({
    clientId: '',
    quotationId: '',
    selectedServices: [],
    businessDescription: '',
    projectObjectives: '',
    expectedDeliverables: '',
    targetAudience: '',
    specialRequirements: '',
    estimatedValue: '',
    advanceRequired: '',
    paymentTerms: '50% advance upon contract signing, 50% on delivery.',
    startDate: '',
    completionDate: '',
    projectManagerId: '',
    notes: ''
  });

  // Document files
  const [agreementFile, setAgreementFile] = useState(null);
  const [requirementsDoc, setRequirementsDoc] = useState(null);

  const selectedClient = clients.find((c) => c.id === formData.clientId);
  const acceptedQuotations = quotations.filter(
    (q) => q.status === 'ACCEPTED' && (!formData.clientId || q.clientId === formData.clientId)
  );

  const handleServiceToggle = (svc) => {
    setFormData((prev) => {
      const exists = prev.selectedServices.includes(svc);
      return {
        ...prev,
        selectedServices: exists
          ? prev.selectedServices.filter((s) => s !== svc)
          : [...prev.selectedServices, svc]
      };
    });
  };

  const handleQuotationSelect = (qId) => {
    const quote = quotations.find((q) => q.id === qId);
    if (quote) {
      setFormData((prev) => ({
        ...prev,
        quotationId: qId,
        clientId: quote.clientId || prev.clientId,
        estimatedValue: parseFloat(quote.totalAmount || 0),
        advanceRequired: (parseFloat(quote.totalAmount || 0) * 0.5).toFixed(2),
        paymentTerms: quote.terms || prev.paymentTerms
      }));
    } else {
      setFormData((prev) => ({ ...prev, quotationId: '' }));
    }
  };

  const handleSubmit = async () => {
    if (!formData.clientId) {
      alert('Please select a client in Step 1.');
      setCurrentStep(1);
      return;
    }

    try {
      // 1. Initialize Onboarding in Backend
      const res = await createOnboarding({
        clientId: formData.clientId,
        quotationId: formData.quotationId || undefined,
        projectManagerId: formData.projectManagerId || undefined,
        advanceRequired: formData.advanceRequired ? parseFloat(formData.advanceRequired) : undefined,
        notes: [
          formData.notes,
          formData.selectedServices.length > 0 ? `Services: ${formData.selectedServices.join(', ')}` : '',
          formData.projectObjectives ? `Objectives: ${formData.projectObjectives}` : ''
        ]
          .filter(Boolean)
          .join(' | ')
      });

      // 2. Upload Agreement if attached
      if (agreementFile) {
        await uploadAgreement({ clientId: formData.clientId, file: agreementFile });
      }

      // 3. Upload Requirements if attached
      if (requirementsDoc || formData.businessDescription) {
        await collectRequirements({
          clientId: formData.clientId,
          data: {
            requirementsNotes: `${formData.businessDescription}\n\nDeliverables: ${formData.expectedDeliverables}\nTarget Audience: ${formData.targetAudience}`,
            requirementsDoc
          }
        });
      }

      router.push(getRoleScopedPath(pathname, 'onboarding/clients'));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to initiate onboarding');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#111827]">Client Onboarding Wizard</h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            5-step formal enterprise onboarding pipeline connecting CRM, Quotations, and Projects.
          </p>
        </div>
        <Link
          href={getRoleScopedPath(pathname, 'onboarding/clients')}
          className="text-xs font-semibold text-[#64748B] hover:text-[#111827] flex items-center gap-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit Wizard</span>
        </Link>
      </div>

      {/* Stepper Header */}
      <div className="p-4 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs">
        <div className="grid grid-cols-5 gap-2">
          {[
            { num: 1, label: 'Client & Quote' },
            { num: 2, label: 'Requirements' },
            { num: 3, label: 'Commercials' },
            { num: 4, label: 'Documents' },
            { num: 5, label: 'Review & Submit' }
          ].map((st) => (
            <div
              key={st.num}
              onClick={() => setCurrentStep(st.num)}
              className={`flex flex-col items-center text-center cursor-pointer p-2 rounded-[10px] transition ${
                currentStep === st.num
                  ? 'bg-[#F2EAFE] text-[#5400C7] font-bold'
                  : currentStep > st.num
                  ? 'text-emerald-600 font-medium'
                  : 'text-[#64748B]'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs mb-1 font-semibold ${
                  currentStep === st.num
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : currentStep > st.num
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-[#F1F5F9] text-[#64748B]'
                }`}
              >
                {currentStep > st.num ? <Check className="w-3.5 h-3.5" /> : st.num}
              </div>
              <span className="text-[11px] truncate w-full">{st.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="p-6 rounded-[16px] bg-white border border-[#E2E8F0] shadow-xs text-xs space-y-6">
        {/* STEP 1: SELECT CLIENT & QUOTATION */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#111827]">Step 1: Select CRM Client &amp; Quotation</h2>
            <p className="text-[#64748B] text-[11px]">
              Bind this onboarding to an active enterprise account from the CRM registry.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-[#111827] mb-1">
                  Registered Client <span className="text-rose-500">*</span>
                </label>
                <CustomSelect
                  value={formData.clientId}
                  onChange={(val) => setFormData({ ...formData, clientId: val })}
                  options={[
                    { value: '', label: '-- Choose Existing Client --' },
                    ...clients.map((c) => ({
                      value: c.id,
                      label: `${c.companyName} (${c.clientCode})`
                    }))
                  ]}
                  placeholder="-- Choose Existing Client --"
                  searchable
                />
                <div className="mt-1 text-[10px] text-[#64748B]">
                  Client not listed?{' '}
                  <Link href={getRoleScopedPath(pathname, 'clients')} className="text-[#2563EB] font-semibold hover:underline">
                    Add new client in CRM
                  </Link>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#111827] mb-1">
                  Approved Quotation Reference (Optional)
                </label>
                <CustomSelect
                  value={formData.quotationId}
                  onChange={(val) => handleQuotationSelect(val)}
                  options={[
                    { value: '', label: '-- None (Direct Onboarding) --' },
                    ...acceptedQuotations.map((q) => ({
                      value: q.id,
                      label: `${q.quotationNo} – ₹ ${parseFloat(q.totalAmount || 0).toLocaleString('en-IN')} (${q.client?.companyName || 'Quotation'})`
                    }))
                  ]}
                  placeholder="-- None (Direct Onboarding) --"
                  searchable
                />
                <div className="mt-1 text-[10px] text-[#64748B]">
                  Only ACCEPTED formal proposals can be bound to onboarding.
                </div>
              </div>
            </div>

            {selectedClient && (
              <div className="p-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="font-semibold text-[#111827]">{selectedClient.companyName}</div>
                <div className="text-[11px] text-[#64748B] mt-0.5">
                  Code: {selectedClient.clientCode} | Email: {selectedClient.email} | Phone: {selectedClient.phone || 'N/A'}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: BUSINESS REQUIREMENTS */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#111827]">Step 2: Business &amp; Technical Requirements</h2>
            <p className="text-[#64748B] text-[11px]">
              Select deliverables and describe client project expectations.
            </p>

            <div>
              <label className="block font-semibold text-[#111827] mb-2">Requested Services</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {SERVICES_LIST.map((svc) => {
                  const isChecked = formData.selectedServices.includes(svc);
                  return (
                    <div
                      key={svc}
                      onClick={() => handleServiceToggle(svc)}
                      className={`p-2.5 rounded-[10px] border cursor-pointer select-none text-[11px] flex items-center gap-2 transition ${
                        isChecked
                          ? 'bg-[#F2EAFE] border-blue-500 text-[#5400C7] font-semibold'
                          : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#111827] hover:bg-slate-100'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => {}}
                        className="w-3.5 h-3.5 text-[#2563EB] rounded"
                      />
                      <span>{svc}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block font-semibold text-[#111827] mb-1">Business Description</label>
                <textarea
                  rows={3}
                  value={formData.businessDescription}
                  onChange={(e) => setFormData({ ...formData, businessDescription: e.target.value })}
                  placeholder="Overview of the client's business domain and industry..."
                  className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#111827] mb-1">Project Objectives</label>
                <textarea
                  rows={3}
                  value={formData.projectObjectives}
                  onChange={(e) => setFormData({ ...formData, projectObjectives: e.target.value })}
                  placeholder="Key milestones, operational targets, conversion goals..."
                  className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#111827] mb-1">Expected Deliverables</label>
                <textarea
                  rows={3}
                  value={formData.expectedDeliverables}
                  onChange={(e) => setFormData({ ...formData, expectedDeliverables: e.target.value })}
                  placeholder="Source code, Figma design systems, iOS/Android builds, documentation..."
                  className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#111827] mb-1">Target Audience &amp; Special Requirements</label>
                <textarea
                  rows={3}
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                  placeholder="Demographics, compliance requirements, custom hosting needs..."
                  className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: COMMERCIAL DETAILS */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#111827]">Step 3: Commercial &amp; Project Manager Allocation</h2>
            <p className="text-[#64748B] text-[11px]">
              Set estimated contractual value, mobilization advance terms, and designate project leadership.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-[#111827] mb-1">Estimated Total Project Value (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.estimatedValue}
                  onChange={(e) => setFormData({ ...formData, estimatedValue: e.target.value })}
                  placeholder="e.g. 150000"
                  className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#111827] mb-1">Required Advance Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.advanceRequired}
                  onChange={(e) => setFormData({ ...formData, advanceRequired: e.target.value })}
                  placeholder="e.g. 75000"
                  className="w-full p-2.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#111827] mb-1">Assigned Project Manager</label>
                <CustomSelect
                  value={formData.projectManagerId}
                  onChange={(val) => setFormData({ ...formData, projectManagerId: val })}
                  options={[
                    { value: '', label: '-- Unassigned (Assign Later) --' },
                    ...employees.map((emp) => ({
                      value: emp.id,
                      label: `${emp.user?.firstName} ${emp.user?.lastName} (${emp.employeeCode})`
                    }))
                  ]}
                  placeholder="-- Unassigned (Assign Later) --"
                  searchable
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <DatePicker
                  label="Expected Start Date"
                  value={formData.startDate}
                  onChange={(val) => setFormData({ ...formData, startDate: val })}
                />
              </div>

              <div>
                <DatePicker
                  label="Expected Completion Date"
                  value={formData.completionDate}
                  onChange={(val) => setFormData({ ...formData, completionDate: val })}
                />
              </div>

              <div>
                <label className="block font-semibold text-[#111827] mb-1">Commercial Payment Terms</label>
                <input
                  type="text"
                  value={formData.paymentTerms}
                  onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                  className="w-full h-[44px] px-3.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#111827]"
                />
              </div>
            </div>

            <div className="p-3 rounded-[10px] bg-amber-50 border border-amber-200 text-amber-800 text-[11px]">
              <strong>Note:</strong> Commercial terms configured here are recorded in the client onboarding profile. Actual advance money must be deposited through the Payments module to complete verification.
            </div>
          </div>
        )}

        {/* STEP 4: DOCUMENTS UPLOAD */}
        {currentStep === 4 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#111827]">Step 4: Supporting Contracts &amp; Documents</h2>
            <p className="text-[#64748B] text-[11px]">
              Attach signed agreements and technical specification files to store in the client document vault.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <label className="block font-semibold text-[#111827] mb-1">Signed Agreement / NDA (PDF)</label>
                <input
                  type="file"
                  onChange={(e) => setAgreementFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-[#64748B] file:mr-3 file:py-1.5 file:px-3 file:rounded-[8px] file:border-0 file:text-xs file:font-semibold file:bg-[#F2EAFE] file:text-[#5400C7] hover:file:bg-blue-100"
                />
                <span className="text-[10px] text-[#64748B] mt-1 block">
                  Automatically advances checklist to "Documents Verified".
                </span>
              </div>

              <div className="p-4 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <label className="block font-semibold text-[#111827] mb-1">Technical Specification File (Doc/PDF)</label>
                <input
                  type="file"
                  onChange={(e) => setRequirementsDoc(e.target.files?.[0] || null)}
                  className="w-full text-xs text-[#64748B] file:mr-3 file:py-1.5 file:px-3 file:rounded-[8px] file:border-0 file:text-xs file:font-semibold file:bg-[#F2EAFE] file:text-[#5400C7] hover:file:bg-blue-100"
                />
                <span className="text-[10px] text-[#64748B] mt-1 block">
                  Wireframes, user stories, architecture diagrams.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: REVIEW & SUBMIT */}
        {currentStep === 5 && (
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#111827]">Step 5: Review &amp; Initiate Onboarding</h2>
            <p className="text-[#64748B] text-[11px]">
              Confirm all operational details before initiating the onboarding pipeline.
            </p>

            <div className="space-y-3">
              <div className="p-3.5 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                <div className="text-[11px] text-[#64748B]">Client Account</div>
                <div className="font-semibold text-sm text-[#111827] mt-0.5">
                  {selectedClient?.companyName || 'Not selected'}{' '}
                  <span className="font-mono text-xs text-[#64748B]">({selectedClient?.clientCode})</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="text-[10px] text-[#64748B] block">Quotation Reference</span>
                  <span className="font-semibold text-[#111827]">
                    {formData.quotationId ? 'Linked' : 'Direct'}
                  </span>
                </div>
                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="text-[10px] text-[#64748B] block">Total Contract Value</span>
                  <span className="font-semibold text-[#111827]">
                    ₹ {parseFloat(formData.estimatedValue || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="text-[10px] text-[#64748B] block">Advance Mobilization</span>
                  <span className="font-semibold text-[#111827]">
                    ₹ {parseFloat(formData.advanceRequired || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="text-[10px] text-[#64748B] block">Services Count</span>
                  <span className="font-semibold text-[#111827]">
                    {formData.selectedServices.length} selected
                  </span>
                </div>
              </div>

              {formData.selectedServices.length > 0 && (
                <div className="p-3 rounded-[12px] bg-[#F8FAFC] border border-[#E2E8F0]">
                  <span className="text-[10px] text-[#64748B] block mb-1">Services Scope</span>
                  <div className="flex flex-wrap gap-1.5">
                    {formData.selectedServices.map((s) => (
                      <span key={s} className="px-2 py-0.5 rounded-full text-[10px] bg-[#F2EAFE] text-[#5400C7] font-medium border border-[#E9D5FF]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Wizard Navigation Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0]">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={() => setCurrentStep((s) => s - 1)}
              className="px-4 py-2 rounded-[10px] border border-[#E2E8F0] text-[#64748B] hover:text-[#111827] font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <div />
          )}

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={() => {
                if (currentStep === 1 && !formData.clientId) {
                  alert('Please select an existing client to proceed.');
                  return;
                }
                setCurrentStep((s) => s + 1);
              }}
              className="px-5 py-2 rounded-[10px] bg-[#2563EB] hover:bg-[#5400C7] text-white font-semibold flex items-center gap-1.5 shadow-md shadow-[#6A00F4]/20 cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isCreating || !formData.clientId}
              onClick={handleSubmit}
              className="px-6 py-2.5 rounded-[10px] bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
            >
              {isCreating ? 'Submitting...' : 'Initiate Client Onboarding'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

