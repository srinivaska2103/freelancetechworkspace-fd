'use client';

import { use } from 'react';
import { useState } from 'react';
import { useCrm } from '@/features/crm/hooks/useCrm';
import { useOnboarding } from '@/features/onboarding/hooks/useOnboarding';
import { useQuotations } from '@/features/quotations/hooks/useQuotations';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import {
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  Calendar,
  CreditCard,
  FolderKanban,
  FileText,
  UserCheck,
  ArrowLeft,
  Plus,
  Upload,
  Clock,
  CheckCircle2,
  IndianRupee,
  Download,
  ExternalLink
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils';
import { Modal } from '@/components/modals/Modal';

export default function ClientProfilePage({ params }) {
  const unwrappedParams = use(params);
  const clientId = unwrappedParams.id;
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname);
  const isCeo = pathname?.includes('/ceo');
  const isAdmin = pathname?.includes('/admin');
  const isPm = pathname?.includes('/project-manager');
  const isFinance = pathname?.includes('/finance');
  const roleBase = isCeo ? 'ceo' : isAdmin ? 'admin' : isPm ? 'project-manager' : isFinance ? 'finance' : 'crm';
  const allClientsHref = companySlug ? `/${companySlug}/${roleBase}/clients` : `/${roleBase}/clients`;

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'projects' | 'payments' | 'invoices' | 'documents' | 'contacts'
  const [isAddContactModal, setIsAddContactModal] = useState(false);
  const [isUploadDocModal, setIsUploadDocModal] = useState(false);

  // Contact form
  const [contactData, setContactData] = useState({
    name: '',
    email: '',
    phone: '',
    designation: '',
    isPrimary: false
  });

  // Document form
  const [docTitle, setDocTitle] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const {
    clientDetail,
    isClientDetailLoading,
    refetchClientDetail,
    addContact,
    isAddingContact,
    uploadDocument,
    isUploadingDocument
  } = useCrm({
    clientId
  });

  if (isClientDetailLoading) {
    return (
      <div className="py-20 text-center text-xs text-slate-400">
        Loading client profile from PostgreSQL...
      </div>
    );
  }

  if (!clientDetail) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
        <h2 className="text-base font-bold text-slate-800">Client Not Found</h2>
        <p className="text-xs text-slate-500 mt-1">The requested client record does not exist or has been removed.</p>
        <Link href={allClientsHref} className="inline-flex items-center gap-1.5 text-xs text-[#6A00F4] font-semibold mt-4 hover:underline">
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to All Clients</span>
        </Link>
      </div>
    );
  }

  // Calculate totals
  const totalProjects = clientDetail.projects?.length || 0;
  const totalPayments = (clientDetail.payments || []).reduce((acc, p) => acc + (parseFloat(p.amount) || 0), 0);
  const totalInvoiced = (clientDetail.invoices || []).reduce((acc, inv) => acc + (parseFloat(inv.totalAmount) || 0), 0);
  const outstandingAmount = Math.max(totalInvoiced - totalPayments, 0);

  const handleAddContactSubmit = async (e) => {
    e.preventDefault();
    try {
      await addContact({ clientId, contactData });
      setIsAddContactModal(false);
      setContactData({ name: '', email: '', phone: '', designation: '', isPrimary: false });
      refetchClientDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add contact');
    }
  };

  const handleUploadDocSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      alert('Please select a file');
      return;
    }
    const formData = new FormData();
    formData.append('document', selectedFile);
    if (docTitle) formData.append('title', docTitle);

    try {
      await uploadDocument({ clientId, formData });
      setIsUploadDocModal(false);
      setDocTitle('');
      setSelectedFile(null);
      setActiveTab('documents');
      refetchClientDetail();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to upload document');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <Link href={allClientsHref} className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 mb-2">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Clients</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {clientDetail.companyName}
            </h1>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]">
              {clientDetail.clientCode}
            </span>
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {clientDetail.status}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAddContactModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-700 dark:text-slate-300 shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Contact</span>
          </button>
          <button
            onClick={() => setIsUploadDocModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white hover:bg-[#5400C7] shadow-sm"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Document</span>
          </button>
        </div>
      </div>

      {/* 4 Financial Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">Total Projects</span>
          <div className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">{totalProjects}</div>
          <span className="text-[10px] text-slate-400">Contracted deliverables</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">Invoiced Amount</span>
          <div className="text-2xl font-bold font-mono text-[#6A00F4] mt-1">{formatCurrency(totalInvoiced)}</div>
          <span className="text-[10px] text-slate-400">Sum of billed invoices</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">Payments Received</span>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-1">{formatCurrency(totalPayments)}</div>
          <span className="text-[10px] text-slate-400">Total credited cash</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <span className="text-xs font-semibold text-slate-500">Outstanding Balance</span>
          <div className="text-2xl font-bold font-mono text-amber-600 mt-1">{formatCurrency(outstandingAmount)}</div>
          <span className="text-[10px] text-slate-400">Pending receivables</span>
        </div>
      </div>

      {/* Profile Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-6 text-xs font-semibold">
          {[
            { id: 'overview', label: 'Company Overview' },
            { id: 'onboarding', label: 'Onboarding Pipeline' },
            { id: 'quotations', label: 'Quotations' },
            { id: 'contacts', label: `Contacts (${clientDetail.contacts?.length || 0})` },
            { id: 'projects', label: `Projects (${clientDetail.projects?.length || 0})` },
            { id: 'invoices', label: `Invoices (${clientDetail.invoices?.length || 0})` },
            { id: 'payments', label: `Payments (${clientDetail.payments?.length || 0})` },
            { id: 'documents', label: `Documents (${clientDetail.documents?.length || 0})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 border-b-2 transition ${
                activeTab === tab.id
                  ? 'border-[#6A00F4] text-[#6A00F4]'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB CONTENT 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Corporate Information</h3>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500">Official Email</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{clientDetail.email}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500">Phone Number</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{clientDetail.phone || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500">Website</span>
                <span className="font-semibold text-[#6A00F4]">{clientDetail.website || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800/60">
                <span className="text-slate-500">GST / Tax ID</span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{clientDetail.taxNumber || 'Not specified'}</span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-500">Registered On</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{formatDate(clientDetail.createdAt)}</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Billing Location &amp; Notes</h3>
            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 block mb-1">Billing Street Address:</span>
                <p className="font-medium text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  {clientDetail.address || 'Address not recorded'}
                  {clientDetail.city && `, ${clientDetail.city}`}
                  {clientDetail.state && `, ${clientDetail.state}`}
                  {clientDetail.country && `, ${clientDetail.country}`}
                  {clientDetail.postalCode && ` - ${clientDetail.postalCode}`}
                </p>
              </div>

              {clientDetail.notes && (
                <div>
                  <span className="text-slate-500 block mb-1">Account Notes:</span>
                  <p className="text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                    {clientDetail.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: ONBOARDING PIPELINE */}
      {activeTab === 'onboarding' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">5-Step Onboarding Safeguard Pipeline</h3>
              <p className="text-[#64748B] text-[11px] mt-0.5">Formal client initialization, NDA signing, and advance disbursement tracking.</p>
            </div>
            <Link
              href="/onboarding/clients"
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Open Full Onboarding Manager &rarr;
            </Link>
          </div>

          {clientDetail.onboarding ? (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Status</span>
                  <span className="font-bold text-[#6A00F4]">{clientDetail.onboarding.status}</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Checklist Progress</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    {clientDetail.onboarding.completedSteps || 0} / {clientDetail.onboarding.totalSteps || 5} steps
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Advance Required</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    ₹ {parseFloat(clientDetail.onboarding.advanceRequired || 0).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-500 block">Advance Verified</span>
                  <span className={`font-bold ${clientDetail.onboarding.isAdvanceReceived ? 'text-emerald-600' : 'text-pink-600'}`}>
                    {clientDetail.onboarding.isAdvanceReceived ? 'Yes, Confirmed' : 'Pending Payment'}
                  </span>
                </div>
              </div>

              {clientDetail.onboarding.agreementUrl && (
                <div className="p-3 rounded-xl bg-[#F2EAFE]/50 border border-[#E9D5FF] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-[#6A00F4]" />
                    <span className="font-semibold text-blue-900">Signed Client Agreement</span>
                  </div>
                  <a
                    href={`http://localhost:5000${clientDetail.onboarding.agreementUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#6A00F4] font-semibold hover:underline"
                  >
                    View Agreement PDF
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              No onboarding workflow active for this client.{' '}
              <Link href="/onboarding/new" className="text-[#6A00F4] font-semibold hover:underline">
                Initiate Onboarding Wizard
              </Link>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: QUOTATIONS */}
      {activeTab === 'quotations' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Proposals &amp; Quotations</h3>
              <p className="text-[#64748B] text-[11px] mt-0.5">Authoritative pricing quotes issued to {clientDetail.companyName}.</p>
            </div>
            <Link
              href="/quotations/new"
              className="px-3 py-1.5 rounded-xl bg-[#6A00F4] text-white font-semibold flex items-center gap-1 hover:bg-[#5400C7] shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Draft New Quotation</span>
            </Link>
          </div>

          <p className="text-slate-500 py-4 text-center">
            View all commercial estimates for this account in the{' '}
            <Link href={`/quotations?search=${clientDetail.companyName}`} className="text-[#6A00F4] font-semibold hover:underline">
              Quotations Console &rarr;
            </Link>
          </p>
        </div>
      )}

      {/* TAB CONTENT 2: CONTACTS */}
      {activeTab === 'contacts' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Authorized Client Representatives</h3>
            <button
              onClick={() => setIsAddContactModal(true)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white hover:bg-[#5400C7] shadow-xs flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Person</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {clientDetail.contacts?.map((contact) => (
              <div
                key={contact.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-xs space-y-2 relative"
              >
                {contact.isPrimary && (
                  <span className="absolute top-3 right-3 text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]">
                    PRIMARY
                  </span>
                )}
                <div className="font-bold text-sm text-slate-900 dark:text-white">{contact.name}</div>
                <div className="text-slate-500 font-medium">{contact.designation || 'Representative'}</div>
                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800 text-slate-600 dark:text-slate-400 space-y-1">
                  <div>Email: <span className="font-mono text-slate-800 dark:text-slate-200">{contact.email}</span></div>
                  <div>Phone: <span className="font-mono text-slate-800 dark:text-slate-200">{contact.phone || 'N/A'}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: PROJECTS */}
      {activeTab === 'projects' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Contracted Projects</h3>
          {(!clientDetail.projects || clientDetail.projects.length === 0) ? (
            <p className="text-xs text-slate-400 py-8 text-center">No projects initiated for this client yet.</p>
          ) : (
            <div className="space-y-3">
              {clientDetail.projects.map((proj) => (
                <div key={proj.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{proj.name}</div>
                    <div className="text-[11px] font-mono text-slate-500">{proj.projectCode} &bull; Budget: {formatCurrency(proj.budget || 0)}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]">
                    {proj.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 4: INVOICES */}
      {activeTab === 'invoices' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Tax Invoices</h3>
          {(!clientDetail.invoices || clientDetail.invoices.length === 0) ? (
            <p className="text-xs text-slate-400 py-8 text-center">No invoices generated for this client yet.</p>
          ) : (
            <div className="space-y-3">
              {clientDetail.invoices.map((inv) => (
                <div key={inv.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold font-mono text-slate-900 dark:text-white">{inv.invoiceNo}</div>
                    <div className="text-[11px] text-slate-500">Amount: {formatCurrency(inv.totalAmount)}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {inv.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 5: PAYMENTS */}
      {activeTab === 'payments' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Payments Credited</h3>
          {(!clientDetail.payments || clientDetail.payments.length === 0) ? (
            <p className="text-xs text-slate-400 py-8 text-center">No payment transactions recorded for this client.</p>
          ) : (
            <div className="space-y-3">
              {clientDetail.payments.map((pay) => (
                <div key={pay.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold font-mono text-slate-900 dark:text-white">{pay.paymentNumber}</div>
                    <div className="text-[11px] text-slate-500 font-mono">{formatDate(pay.paymentDate)}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold font-mono text-emerald-600">{formatCurrency(pay.amount)}</div>
                    <span className="text-[10px] text-slate-400 uppercase">{pay.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 6: DOCUMENTS */}
      {activeTab === 'documents' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">Uploaded Agreements &amp; Files</h3>
            <button
              onClick={() => setIsUploadDocModal(true)}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white hover:bg-[#5400C7] shadow-xs flex items-center gap-1"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Document</span>
            </button>
          </div>

          {(!clientDetail.documents || clientDetail.documents.length === 0) ? (
            <p className="text-xs text-slate-400 py-8 text-center">No documents uploaded for this client yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {clientDetail.documents.map((doc) => {
                const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
                const fileDownloadUrl = doc.fileUrl?.startsWith('http') ? doc.fileUrl : (apiBase + doc.fileUrl);
                return (
                  <div key={doc.id} className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-xs flex items-center justify-between hover:border-purple-300 transition-all shadow-xs">
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="p-2.5 rounded-xl bg-purple-50 text-[#6A00F4] shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 dark:text-white truncate" title={doc.title}>{doc.title}</div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{formatDate(doc.createdAt)}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={fileDownloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:text-[#6A00F4] hover:border-purple-300 transition-colors cursor-pointer shadow-2xs text-[11px] font-semibold"
                        title="View / Download document"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ADD CONTACT MODAL */}
      <Modal
        isOpen={isAddContactModal}
        onClose={() => setIsAddContactModal(false)}
        title="Add Client Contact Person"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddContactSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={contactData.name}
              onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Email *</label>
            <input
              type="email"
              required
              value={contactData.email}
              onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Phone</label>
            <input
              type="tel"
              value={contactData.phone}
              onChange={(e) => setContactData({ ...contactData, phone: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Designation</label>
            <input
              type="text"
              value={contactData.designation}
              onChange={(e) => setContactData({ ...contactData, designation: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="isPrimary"
              checked={contactData.isPrimary}
              onChange={(e) => setContactData({ ...contactData, isPrimary: e.target.checked })}
              className="rounded text-[#6A00F4]"
            />
            <label htmlFor="isPrimary" className="text-slate-600 cursor-pointer">Set as Primary Contact</label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t">
            <button type="button" onClick={() => setIsAddContactModal(false)} className="px-3 py-1.5 rounded-xl border">Cancel</button>
            <button type="submit" disabled={isAddingContact} className="px-4 py-1.5 rounded-xl bg-[#6A00F4] text-white font-semibold">
              {isAddingContact ? 'Saving...' : 'Add Contact'}
            </button>
          </div>
        </form>
      </Modal>

      {/* UPLOAD DOCUMENT MODAL */}
      <Modal
        isOpen={isUploadDocModal}
        onClose={() => setIsUploadDocModal(false)}
        title="Upload Client Document"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleUploadDocSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Document Title (Optional)</label>
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="e.g. Master Services Agreement (MSA)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">Select File (PDF, DOCX, PNG) *</label>
            <input
              type="file"
              required
              onChange={(e) => setSelectedFile(e.target.files[0])}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-[#F2EAFE] file:text-[#5400C7] file:font-semibold"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t">
            <button type="button" onClick={() => setIsUploadDocModal(false)} className="px-3 py-1.5 rounded-xl border">Cancel</button>
            <button type="submit" disabled={isUploadingDocument} className="px-4 py-1.5 rounded-xl bg-[#6A00F4] text-white font-semibold">
              {isUploadingDocument ? 'Uploading...' : 'Upload File'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

