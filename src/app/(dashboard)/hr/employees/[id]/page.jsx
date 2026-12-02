'use client';

import { ModernDatePicker } from '@/components/forms/ModernDatePicker';

import { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useEmployeeFullProfile, useHrMutations, useDepartments, useDesignations, useEmployees } from '@/features/hr/hooks/useHr';
import { useAuthStore } from '@/store/authStore';
import { toast } from '@/components/common/Toast';
import {
  User,
  Building2,
  Briefcase,
  Phone,
  Mail,
  MapPin,
  Calendar,
  FolderKanban,
  CheckSquare,
  Clock,
  CalendarDays,
  Wallet,
  FileText,
  Upload,
  ArrowLeft,
  RefreshCw,
  Plus,
  Pencil,
  X,
  Check
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getRoleScopedPath } from '@/utils/routeHelper';
import { ModernSelect } from '@/components/forms/ModernSelect';

export default function EmployeeProfilePage() {
  const pathname = usePathname();
  const params = useParams();
  const id = params?.id;
  const { user } = useAuthStore();
  const { data: employee, isLoading, refetch, isFetching } = useEmployeeFullProfile(id);
  const { uploadDocumentMutation, updateEmployeeMutation } = useHrMutations();
  const { data: departments } = useDepartments();
  const { data: designations } = useDesignations();
  const { data: managersData } = useEmployees({ limit: 100, status: 'ACTIVE' });

  const managers = managersData?.data?.employees || managersData?.data || [];

  // Edit employee allowed ONLY for CEO, ADMIN, and HR_MANAGER
  const canEdit = user?.role === 'CEO' || user?.role === 'ADMIN' || user?.role === 'HR_MANAGER';

  const [activeTab, setActiveTab] = useState('OVERVIEW');
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState('Resume');
  const [docFile, setDocFile] = useState(null);

  // Edit Modal State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editDateOfJoining, setEditDateOfJoining] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editEmergencyContact, setEditEmergencyContact] = useState('');
  const [editDepartmentId, setEditDepartmentId] = useState('');
  const [editDesignationId, setEditDesignationId] = useState('');
  const [editManagerId, setEditManagerId] = useState('');
  const [editEmploymentType, setEditEmploymentType] = useState('FULL_TIME');
  const [editRole, setEditRole] = useState('EMPLOYEE');

  const handleOpenEditModal = () => {
    if (!employee) return;
    setEditFirstName(employee.user?.firstName || '');
    setEditLastName(employee.user?.lastName || '');
    setEditPhone(employee.phone || '');
    setEditAddress(employee.address || '');
    setEditEmergencyContact(employee.emergencyContact || '');
    setEditDepartmentId(employee.departmentId || employee.department?.id || '');
    setEditDesignationId(employee.designationId || employee.designation?.id || '');
    setEditManagerId(employee.managerId || employee.manager?.id || '');
    setEditEmploymentType(employee.employmentType || 'FULL_TIME');
    setEditRole(employee.user?.role || 'EMPLOYEE');
    setEditModalOpen(true);
  };

  const handleDepartmentChange = (newDeptId) => {
    setEditDepartmentId(newDeptId);
    if (!newDeptId) {
      setEditDesignationId('');
      return;
    }
    // Check if currently selected designation belongs to the new department
    const allDesigs = (designations?.data || designations) || [];
    const validInNewDept = allDesigs.some(
      (d) => d.id === editDesignationId && d.departmentId === newDeptId
    );
    if (!validInNewDept) {
      setEditDesignationId('');
    }
  };

  // Filter available designations based on selected department
  const availableDesignations = useMemo(() => {
    const allDesigs = (designations?.data || designations) || [];
    if (!editDepartmentId) return [];
    return allDesigs.filter((d) => d.departmentId === editDepartmentId && (d.status || 'ACTIVE') === 'ACTIVE');
  }, [designations, editDepartmentId]);

  // Active departments only for selection
  const activeDepartmentOptions = useMemo(() => {
    const allDepts = (departments || []);
    return [
      { value: '', label: '-- No Department --' },
      ...allDepts
        .filter((d) => (d.status || 'ACTIVE') === 'ACTIVE' || d.id === employee?.departmentId)
        .map((d) => ({
          value: d.id,
          label: d.name
        }))
    ];
  }, [departments, employee]);

  const designationOptions = useMemo(() => {
    return [
      { value: '', label: '-- Select Designation --' },
      ...availableDesignations.map((ds) => ({
        value: ds.id,
        label: ds.title
      }))
    ];
  }, [availableDesignations]);

  // Authorized roles the current user can assign
  const availableRoleOptions = useMemo(() => {
    if (user?.role === 'CEO') {
      return [
        { value: 'EMPLOYEE', label: 'Employee' },
        { value: 'TEAM_LEADER', label: 'Team Leader' },
        { value: 'PROJECT_MANAGER', label: 'Project Manager' },
        { value: 'FINANCE_MANAGER', label: 'Finance Manager' },
        { value: 'HR_MANAGER', label: 'HR Manager' },
        { value: 'ADMIN', label: 'Admin' },
        { value: 'CEO', label: 'CEO' }
      ];
    }
    if (user?.role === 'ADMIN') {
      return [
        { value: 'EMPLOYEE', label: 'Employee' },
        { value: 'TEAM_LEADER', label: 'Team Leader' },
        { value: 'PROJECT_MANAGER', label: 'Project Manager' },
        { value: 'FINANCE_MANAGER', label: 'Finance Manager' },
        { value: 'HR_MANAGER', label: 'HR Manager' },
        { value: 'ADMIN', label: 'Admin' }
      ];
    }
    // HR can view current role, but cannot escalate
    return [
      { value: employee?.user?.role || 'EMPLOYEE', label: employee?.user?.role || 'Employee' }
    ];
  }, [user, employee]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!canEdit) {
      toast.error('Only CEO, Admin, and HR Managers can edit employee details.');
      return;
    }

    try {
      await updateEmployeeMutation.mutateAsync({
        id: employee.id,
        data: {
          firstName: editFirstName.trim(),
          lastName: editLastName.trim(),
          email: editEmail.trim(),
          dateOfJoining: editDateOfJoining || undefined,
          phone: editPhone.trim() || undefined,
          address: editAddress.trim() || undefined,
          emergencyContact: editEmergencyContact.trim() || undefined,
          departmentId: editDepartmentId || null,
          designationId: editDesignationId || null,
          managerId: editManagerId || null,
          employmentType: editEmploymentType,
          role: editRole
        }
      });
      toast.success('Employee profile updated successfully.');
      setEditModalOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to update employee.');
    }
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center text-xs text-slate-400">
        Loading employee profile workspace...
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="py-24 text-center space-y-3">
        <p className="text-sm text-slate-600">Employee record not found.</p>
        <Link href={getRoleScopedPath(pathname, 'employees')} className="text-xs text-[#6A00F4] underline">
          Back to Employee List
        </Link>
      </div>
    );
  }

  const handleDocumentUpload = async (e) => {
    e.preventDefault();
    if (!docFile || !docTitle.trim()) return;

    const formData = new FormData();
    formData.append('employeeId', employee.id);
    formData.append('title', docTitle.trim());
    formData.append('documentType', docType);
    formData.append('file', docFile);

    await uploadDocumentMutation.mutateAsync(formData);
    setDocModalOpen(false);
    setDocTitle('');
    setDocFile(null);
    refetch();
  };

  const tabs = [
    { key: 'OVERVIEW', label: 'Overview', icon: User },
    { key: 'PROJECTS', label: 'Projects', icon: FolderKanban },
    { key: 'TASKS', label: 'Tasks', icon: CheckSquare },
    { key: 'ATTENDANCE', label: 'Attendance', icon: Clock },
    { key: 'LEAVE', label: 'Leave', icon: CalendarDays },
    { key: 'PAYROLL', label: 'Payroll', icon: Wallet },
    { key: 'DOCUMENTS', label: 'Documents', icon: FileText }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Top Header Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href={getRoleScopedPath(pathname, 'employees')}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="w-14 h-14 rounded-2xl bg-[#6A00F4]/10 text-[#6A00F4] font-extrabold flex items-center justify-center text-lg shrink-0">
            {employee.user?.firstName?.[0] || 'E'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                {employee.user?.firstName} {employee.user?.lastName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#F2EAFE] text-[#5400C7] border border-[#E9D5FF]">
                {employee.employeeCode}
              </span>
              {employee.user?.role && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                  {employee.user.role.replace('_', ' ')}
                </span>
              )}
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${
                  employee.status === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {employee.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {employee.designation?.title || 'Team Member'} · {employee.department?.name || 'FREELANCE TECH'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {canEdit && (
            <button
              onClick={handleOpenEditModal}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white transition shadow-xs cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Profile</span>
            </button>
          )}

          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 text-slate-700 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl transition cursor-pointer whitespace-nowrap ${
                activeTab === t.key
                  ? 'bg-[#F2EAFE] text-[#6A00F4] dark:bg-blue-950/40 dark:text-purple-400'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'OVERVIEW' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Contact & Personal Details</h2>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Official Email:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{employee.user?.email}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Phone:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{employee.phone || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Address:</span>
                <span className="font-semibold text-slate-900 dark:text-white text-right max-w-xs">{employee.address || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Emergency Contact:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{employee.emergencyContact || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Employment & Hierarchy</h2>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">System Role:</span>
                <span className="font-bold text-[#6A00F4] dark:text-purple-400">
                  {employee.user?.role ? employee.user.role.replace('_', ' ') : 'EMPLOYEE'}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Department:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{employee.department?.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Designation:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{employee.designation?.title || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Reporting Manager:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {employee.manager?.user ? `${employee.manager.user.firstName} ${employee.manager.user.lastName}` : 'Direct CEO'}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Joining Date:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {new Date(employee.dateOfJoining).toLocaleDateString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                <span className="text-slate-500">Employment Type:</span>
                <span className="font-semibold text-slate-900 dark:text-white">{employee.employmentType}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Projects */}
      {activeTab === 'PROJECTS' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Assigned Projects</h2>
          {(employee.projectMemberships || []).length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No project assignments recorded for this employee yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {employee.projectMemberships.map((pm) => (
                <div key={pm.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{pm.project?.name}</div>
                    <div className="text-[11px] text-slate-400">{pm.project?.projectCode} · Role: {pm.role}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F2EAFE] text-[#5400C7]">
                    {pm.project?.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Tasks */}
      {activeTab === 'TASKS' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Assigned Tasks</h2>
          {(employee.tasks || []).length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No tasks assigned to this employee currently.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {employee.tasks.map((task) => (
                <div key={task.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{task.title}</div>
                    <div className="text-[11px] text-slate-400">{task.project?.name} ({task.project?.projectCode})</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Attendance */}
      {activeTab === 'ATTENDANCE' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Recent Attendance Logs</h2>
          {(employee.attendanceRecords || []).length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No attendance records logged for this employee.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {employee.attendanceRecords.map((att) => (
                <div key={att.id} className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-600">{new Date(att.date).toLocaleDateString('en-IN')}</span>
                  <span className="font-semibold text-emerald-600">{att.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Leave */}
      {activeTab === 'LEAVE' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Leave Requests History</h2>
          {(employee.leaveRequests || []).length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No leave requests filed.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {employee.leaveRequests.map((l) => (
                <div key={l.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{l.leaveType?.name || 'Leave'} ({l.totalDays} days)</div>
                    <div className="text-[11px] text-slate-400">{new Date(l.startDate).toLocaleDateString()} to {new Date(l.endDate).toLocaleDateString()} · {l.reason}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700">
                    {l.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 6: Payroll */}
      {activeTab === 'PAYROLL' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Payroll & Payslips</h2>
          {(employee.payrolls || []).length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No processed payroll records for this employee.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {employee.payrolls.map((pr) => (
                <div key={pr.id} className="py-3 flex items-center justify-between">
                  <div className="font-semibold text-slate-900 dark:text-white">{pr.payrollNo} · ₹{pr.netSalary}</div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700">
                    {pr.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 7: Documents */}
      {activeTab === 'DOCUMENTS' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Employee Documents & Certificates</h2>
            <button
              onClick={() => setDocModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#6A00F4] text-white"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Document</span>
            </button>
          </div>

          {(employee.documents || []).length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No documents uploaded for this employee.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {employee.documents.map((doc) => (
                <div key={doc.id} className="py-3 flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{doc.title}</div>
                    <div className="text-[11px] text-slate-400">{doc.documentType} · Uploaded {new Date(doc.createdAt).toLocaleDateString()}</div>
                  </div>
                  <a
                    href={`http://localhost:5000${doc.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-[#6A00F4] hover:bg-[#F2EAFE] transition"
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Upload Document Modal */}
      {docModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Upload Employee Document</h3>
            <form onSubmit={handleDocumentUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Document Title *
                </label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. Master Services Agreement"
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Category *
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="Resume">Resume</option>
                  <option value="Offer Letter">Offer Letter</option>
                  <option value="Employment Agreement">Employment Agreement</option>
                  <option value="Certificate">Certificate</option>
                  <option value="Identity Document">Identity Document</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  File Attachment *
                </label>
                <input
                  type="file"
                  required
                  onChange={(e) => setDocFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#F2EAFE] file:text-[#5400C7] hover:file:bg-blue-100 cursor-pointer"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDocModalOpen(false)}
                  className="px-4 py-2 text-xs rounded-xl border border-slate-200 text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadDocumentMutation.isPending}
                  className="px-4 py-2 text-xs rounded-xl bg-[#6A00F4] text-white font-semibold"
                >
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Employee Modal (CEO & HR ONLY) */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-7 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F2EAFE] dark:bg-purple-950/40 text-[#6A00F4] flex items-center justify-center font-bold">
                  <Pencil className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Edit Employee Profile</h3>
                  <p className="text-xs text-slate-500">Update staff details, department assignment, and reporting hierarchy.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    First Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Last Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Official Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
                  />
                </div>

                <div>
                  <ModernDatePicker
                    label="Joining Date"
                    value={editDateOfJoining}
                    onChange={(val) => setEditDateOfJoining(val)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Emergency Contact
                  </label>
                  <input
                    type="text"
                    value={editEmergencyContact}
                    onChange={(e) => setEditEmergencyContact(e.target.value)}
                    placeholder="Contact name & number"
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Residential Address
                </label>
                <textarea
                  rows={2}
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                  placeholder="Door No, Street, City, State, PIN Code"
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#6A00F4]/15 focus:border-[#6A00F4] transition resize-none"
                />
              </div>

              {/* Modern Dropdown Selects */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ModernSelect
                  label="Department"
                  value={editDepartmentId}
                  onChange={handleDepartmentChange}
                  placeholder="-- No Department --"
                  options={activeDepartmentOptions}
                />

                <ModernSelect
                  label="Designation"
                  value={editDesignationId}
                  onChange={setEditDesignationId}
                  disabled={!editDepartmentId}
                  placeholder={!editDepartmentId ? 'Select Department first' : '-- Select Designation --'}
                  options={designationOptions}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ModernSelect
                  label="Reporting Manager"
                  value={editManagerId}
                  onChange={setEditManagerId}
                  placeholder="Direct to CEO (No Manager)"
                  options={[
                    { value: '', label: 'Direct to CEO (No Manager)' },
                    ...(managers || [])
                      .filter((m) => m.id !== employee.id)
                      .map((m) => ({
                        value: m.id,
                        label: `${m.user?.firstName} ${m.user?.lastName} (${m.employeeCode})`
                      }))
                  ]}
                />

                <ModernSelect
                  label="Employment Type"
                  value={editEmploymentType}
                  onChange={setEditEmploymentType}
                  options={[
                    { value: 'FULL_TIME', label: 'Full Time' },
                    { value: 'PART_TIME', label: 'Part Time' },
                    { value: 'CONTRACT', label: 'Contract' },
                    { value: 'INTERN', label: 'Intern' }
                  ]}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <ModernSelect
                  label="System Role"
                  value={editRole}
                  onChange={setEditRole}
                  options={availableRoleOptions}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-5 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updateEmployeeMutation.isPending}
                  className="px-6 py-2.5 text-xs font-semibold rounded-xl bg-[#6A00F4] hover:bg-[#5400C7] text-white transition flex items-center gap-2 shadow-md shadow-[#6A00F4]/20 cursor-pointer"
                >
                  {updateEmployeeMutation.isPending ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

