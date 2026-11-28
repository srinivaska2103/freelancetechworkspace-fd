'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import axios from '@/lib/axios';
import { TeamNavigationTabs } from '@/components/team/TeamNavigationTabs';
import { Modal } from '@/components/modals/Modal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { DatePicker } from '@/components/ui/DatePicker';
import { toast } from '@/components/common/Toast';
import { LoadingSpinner } from '@/components/common/Feedback';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import {
  Users,
  Plus,
  FolderKanban,
  Calendar,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  AlertCircle,
  Search,
  Filter,
  Trash2
} from 'lucide-react';

const RESPONSIBILITY_OPTIONS = [
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'UI_UX_DESIGNER', label: 'UI/UX Designer' },
  { value: 'QA_TESTER', label: 'QA Tester' },
  { value: 'PROJECT_COORDINATOR', label: 'Project Coordinator' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps Engineer' },
  { value: 'CONTENT_DEVELOPER', label: 'Content Developer' },
  { value: 'OTHER', label: 'Other' }
];

export default function ProjectTeamsPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const isPm = pathname?.includes('/project-manager');
  const roleBase = isPm ? 'project-manager' : 'team-leader';

  const [teams, setTeams] = useState([]);
  const [authorizedProjects, setAuthorizedProjects] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Create Team Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [teamName, setTeamName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]); // array of { employeeId, responsibility }
  const [candidateSearch, setCandidateSearch] = useState('');

  // Fetch initial data
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [teamsRes, projectsRes, candidatesRes] = await Promise.all([
        axios.get('/projects/teams'),
        axios.get('/projects/teams/authorized-projects'),
        axios.get('/projects/teams/candidates')
      ]);

      setTeams(teamsRes.data?.data || []);
      setAuthorizedProjects(teamsRes.data?.data?.length ? projectsRes.data?.data || [] : projectsRes.data?.data || []);
      setCandidates(candidatesRes.data?.data || []);
    } catch (err) {
      console.error('Error loading team data:', err);
      toast.error(err.response?.data?.message || 'Failed to load project teams.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Member selection helper
  const toggleMemberSelection = (employeeId) => {
    const exists = selectedMembers.find((m) => m.employeeId === employeeId);
    if (exists) {
      setSelectedMembers(selectedMembers.filter((m) => m.employeeId !== employeeId));
    } else {
      setSelectedMembers([...selectedMembers, { employeeId, responsibility: 'FULLSTACK_DEVELOPER' }]);
    }
  };

  const updateMemberResponsibility = (employeeId, responsibility) => {
    setSelectedMembers(
      selectedMembers.map((m) => (m.employeeId === employeeId ? { ...m, responsibility } : m))
    );
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!selectedProjectId) {
      toast.error('Please select an authorized project.');
      return;
    }
    if (!teamName.trim()) {
      toast.error('Please provide a team name.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await axios.post('/projects/teams', {
        projectId: selectedProjectId,
        teamName: teamName.trim(),
        description: description.trim() || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        status: 'ACTIVE',
        members: selectedMembers
      });

      toast.success(res.data?.message || 'Project team created successfully!');
      setIsCreateModalOpen(false);
      // Reset form
      setSelectedProjectId('');
      setTeamName('');
      setDescription('');
      setStartDate('');
      setEndDate('');
      setSelectedMembers([]);
      loadData();
    } catch (err) {
      console.error('Error creating team:', err);
      toast.error(err.response?.data?.message || 'Failed to create project team.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteTeam = async (teamId, teamName, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(`Are you sure you want to delete project team "${teamName}"? This action will remove the squad and cannot be undone.`)) {
      return;
    }

    try {
      await axios.delete(`/projects/teams/${teamId}`);
      toast.success(`Project Team "${teamName}" deleted successfully.`);
      loadData();
    } catch (err) {
      console.error('Failed to delete team:', err);
      toast.error(err.response?.data?.message || 'Failed to delete project team.');
    }
  };

  // Filtered teams
  const filteredTeams = teams.filter((t) => {
    const matchesSearch =
      t.teamName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.project?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.project?.projectCode.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredCandidates = candidates.filter(
    (c) =>
      c.fullName.toLowerCase().includes(candidateSearch.toLowerCase()) ||
      c.employeeCode.toLowerCase().includes(candidateSearch.toLowerCase()) ||
      c.department.toLowerCase().includes(candidateSearch.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <TeamNavigationTabs activeTab="project-teams" />

      {/* Header and Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#E8E6F0] rounded-2xl p-6 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#17172B]">Project Teams & Squads</h1>
          <p className="text-xs text-slate-500 mt-1">
            Build specialized delivery teams for your assigned projects, configure responsibilities, and monitor member workloads.
          </p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Project Team</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white border border-[#E8E6F0] rounded-xl p-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search team name, project or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E8E6F0] bg-slate-50/50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition"
          />
        </div>
        <div className="w-full sm:w-48 shrink-0">
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              { value: 'ACTIVE', label: 'Active Teams' },
              { value: 'INACTIVE', label: 'Inactive' },
              { value: 'ARCHIVED', label: 'Archived' }
            ]}
          />
        </div>
      </div>

      {/* Teams Grid */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-3 text-xs font-mono text-slate-400">Loading project teams...</p>
        </div>
      ) : filteredTeams.length === 0 ? (
        <div className="bg-white border border-[#E8E6F0] rounded-2xl p-12 text-center">
          <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-700">No Project Teams Found</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            You have not formed any project teams yet. Create a dedicated team for your assigned projects to delegate tasks and track progress.
          </p>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-50 text-[#6A00F4] hover:bg-purple-100 text-xs font-semibold transition"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Team</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTeams.map((team) => (
            <div
              key={team.id}
              className="bg-white border border-[#E8E6F0] rounded-2xl p-5 shadow-xs hover:border-[#6A00F4] hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-[#6A00F4] bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-md">
                      {team.project?.projectCode}
                    </span>
                    <h3 className="font-bold text-base text-[#17172B] mt-2 leading-tight">
                      {team.teamName}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">{team.project?.name}</p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      team.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {team.status}
                  </span>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-500 mt-3 line-clamp-2">
                  {team.description || 'Dedicated agile delivery squad for corporate milestones.'}
                </p>

                {/* Project Involvement & Metrics */}
                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">Project Scope</span>
                    <span className="font-bold text-slate-800 line-clamp-1 mt-0.5">{team.project?.name || 'Dedicated Project'}</span>
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">{team.project?.projectCode}</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-2.5">
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">Deployment</span>
                    <span className="font-bold text-[#6A00F4] block mt-0.5">1 Project Squad</span>
                    <span className="text-[10px] text-emerald-600 font-medium mt-0.5 block">
                      {team.status === 'ACTIVE' ? 'Active Execution' : team.status}
                    </span>
                  </div>
                </div>

                {/* Leader & Member Avatars */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#6A00F4] to-[#D414A5] text-white flex items-center justify-center font-bold text-xs shrink-0">
                      {team.teamLeader?.user?.firstName?.[0] || 'L'}
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] text-slate-400 uppercase font-semibold">Team Lead</p>
                      <p className="text-xs font-bold text-slate-700 leading-none">
                        {team.teamLeader?.user?.firstName} {team.teamLeader?.user?.lastName}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Squad Size</p>
                    <p className="text-xs font-bold text-[#6A00F4] leading-none">
                      {team.members?.length || 0} Members
                    </p>
                  </div>
                </div>

                {/* Team Members List preview */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {team.members?.slice(0, 4).map((m) => (
                    <span
                      key={m.id}
                      className="text-[10px] bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md font-medium"
                    >
                      {m.employee?.user?.firstName} ({m.responsibility.replace(/_/g, ' ')})
                    </span>
                  ))}
                  {team.members?.length > 4 && (
                    <span className="text-[10px] bg-purple-50 text-[#6A00F4] px-1.5 py-0.5 rounded-md font-bold">
                      +{team.members.length - 4} more
                    </span>
                  )}
                </div>
              </div>

              {/* Action Link */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  {team.startDate ? `Started ${new Date(team.startDate).toLocaleDateString()}` : 'Active Delivery'}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleDeleteTeam(team.id, team.teamName, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Delete Project Team"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <Link
                    href={`/${companySlug}/${roleBase}/project-teams/${team.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6A00F4] hover:text-[#5800cc] transition"
                  >
                    <span>Team Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE TEAM MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Dedicated Project Team"
        subtitle="Form an agile delivery squad for an authorized client engagement."
        size="xl"
      >
        <form onSubmit={handleCreateTeam} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Project Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Select Authorized Project *
              </label>
              <CustomSelect
                value={selectedProjectId}
                onChange={setSelectedProjectId}
                options={[
                  { value: '', label: '-- Choose Assigned Project --' },
                  ...authorizedProjects.map((p) => ({
                    value: p.id,
                    label: `${p.projectCode} — ${p.name} (${p.client?.companyName || 'Corporate'})`
                  }))
                ]}
              />
              {authorizedProjects.length === 0 && (
                <p className="text-[11px] text-amber-600 mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  You do not have any authorized projects assigned yet.
                </p>
              )}
            </div>

            {/* Team Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Team / Squad Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Core Engineering Alpha, UI Delivery Squad"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8E6F0] bg-slate-50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Team Scope / Description
            </label>
            <textarea
              rows={2}
              placeholder="Outline project sprint objectives, architecture domain, or delivery targets..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#E8E6F0] bg-slate-50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition resize-none"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <DatePicker value={startDate} onChange={setStartDate} placeholder="Project sprint start" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Target End Date (Optional)
              </label>
              <DatePicker value={endDate} onChange={setEndDate} placeholder="Delivery milestone" />
            </div>
          </div>

          {/* Member Selection Interface with Workload & Availability */}
          <div className="pt-3 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Select Team Members ({selectedMembers.length} selected)
              </label>
              <span className="text-[11px] text-slate-400">Available workforce registry</span>
            </div>

            {/* Candidate Search */}
            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter employees by name, code or department..."
                value={candidateSearch}
                onChange={(e) => setCandidateSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-[#E8E6F0] bg-slate-50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition"
              />
            </div>

            {/* Candidate List */}
            <div className="max-h-64 overflow-y-auto border border-[#E8E6F0] rounded-xl p-2.5 space-y-2 bg-slate-50/50 sidebar-scroll">
              {filteredCandidates.length === 0 ? (
                <p className="text-center py-6 text-xs text-slate-400">No active employees found.</p>
              ) : (
                filteredCandidates.map((emp) => {
                  const isSelected = selectedMembers.some((m) => m.employeeId === emp.id);
                  const selectedMemberObj = selectedMembers.find((m) => m.employeeId === emp.id);

                  return (
                    <div
                      key={emp.id}
                      className={`p-3 rounded-xl border transition ${
                        isSelected
                          ? 'bg-purple-50/70 border-purple-300 shadow-2xs'
                          : 'bg-white border-[#E8E6F0] hover:border-slate-300'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <label className="flex items-center gap-3 cursor-pointer select-none flex-1">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleMemberSelection(emp.id)}
                            className="w-4 h-4 rounded-sm text-[#6A00F4] focus:ring-[#6A00F4] border-slate-300 cursor-pointer"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-800">{emp.fullName}</span>
                              <span className="text-[10px] font-mono text-purple-600 bg-purple-100/70 px-1.5 py-0.2 rounded-xs font-semibold">
                                {emp.employeeCode}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {emp.department} • {emp.designation}
                            </p>
                          </div>
                        </label>

                        {/* Workload Indicator */}
                        <div className="shrink-0 flex items-center">
                          <span
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                              emp.availability === 'High'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : emp.availability === 'Moderate'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}
                          >
                            {emp.availability} Availability ({emp.activeAssignmentsCount} projects)
                          </span>
                        </div>
                      </div>

                      {/* Project Responsibility Selector if checked */}
                      {isSelected && (
                        <div className="mt-2.5 pt-2.5 border-t border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <span className="text-[11px] font-semibold text-purple-900 shrink-0">
                            Project-Specific Responsibility:
                          </span>
                          <div className="w-full sm:w-64">
                            <CustomSelect
                              value={selectedMemberObj?.responsibility || 'OTHER'}
                              onChange={(val) => updateMemberResponsibility(emp.id, val)}
                              options={RESPONSIBILITY_OPTIONS}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !selectedProjectId}
              className="px-5 py-2.5 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span>Establishing Team...</span>
                </>
              ) : (
                <span>Establish Project Team</span>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
