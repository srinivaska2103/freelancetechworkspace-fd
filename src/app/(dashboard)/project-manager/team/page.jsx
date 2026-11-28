'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import axios from '@/lib/axios';
import { TeamNavigationTabs } from '@/components/team/TeamNavigationTabs';
import { Modal } from '@/components/modals/Modal';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { toast } from '@/components/common/Toast';
import { LoadingSpinner } from '@/components/common/Feedback';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';
import {
  Users,
  FolderKanban,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  AlertCircle,
  Search,
  Plus,
  UserCheck,
  Award,
  Layers
} from 'lucide-react';

export default function PmTeamManagementPage() {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';

  const [teamLeaders, setTeamLeaders] = useState([]);
  const [projectTeams, setProjectTeams] = useState([]);
  const [authorizedProjects, setAuthorizedProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('leaders'); // 'leaders' | 'teams'

  // Assign Project to Team Leader Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTLId, setSelectedTLId] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [teamName, setTeamName] = useState('');
  const [description, setDescription] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [leadersRes, teamsRes, projectsRes] = await Promise.all([
        axios.get('/projects/teams/leaders'),
        axios.get('/projects/teams'),
        axios.get('/projects/teams/authorized-projects')
      ]);

      setTeamLeaders(leadersRes.data?.data || []);
      setProjectTeams(teamsRes.data?.data || []);
      setAuthorizedProjects(projectsRes.data?.data || []);
    } catch (err) {
      console.error('Error loading team data:', err);
      toast.error(err.response?.data?.message || 'Failed to fetch team data.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAssignModal = (tlId = '') => {
    setSelectedTLId(tlId || (teamLeaders[0]?.id || ''));
    setSelectedProjectId(authorizedProjects[0]?.id || '');
    setTeamName('');
    setDescription('');
    setIsAssignModalOpen(true);
  };

  const handleAssignProjectToLeader = async (e) => {
    e.preventDefault();
    if (!selectedTLId) {
      toast.error('Please select a Team Leader.');
      return;
    }
    if (!selectedProjectId) {
      toast.error('Please select a Project.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await axios.post('/projects/teams/assign-leader', {
        projectId: selectedProjectId,
        teamLeaderEmployeeId: selectedTLId,
        teamName: teamName.trim() || undefined,
        description: description.trim() || undefined
      });

      toast.success(res.data?.message || 'Project successfully assigned to Team Leader!');
      setIsAssignModalOpen(false);
      loadData();
    } catch (err) {
      console.error('Assign project error:', err);
      toast.error(err.response?.data?.message || 'Failed to assign project to Team Leader.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filtered Team Leaders
  const filteredLeaders = teamLeaders.filter(
    (tl) =>
      tl.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tl.employeeCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tl.assignedProjects?.some((p) => p.projectName?.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Filtered Teams
  const filteredTeams = projectTeams.filter(
    (t) =>
      t.teamName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.project?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.teamLeader?.user?.firstName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <TeamNavigationTabs activeTab="project-teams" />

      {/* Header and Action */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-[#E8E6F0] rounded-2xl p-6 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-[#17172B]">Project Team &amp; Leadership Oversight</h1>
          <p className="text-xs text-slate-500 mt-1">
            Delegate client projects to verified Team Leaders, monitor active delivery squads, and review member allocations.
          </p>
        </div>
        <button
          onClick={() => handleOpenAssignModal()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs transition shrink-0"
        >
          <Award className="w-4 h-4" />
          <span>Assign Project to Team Leader</span>
        </button>
      </div>

      {/* Control & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-[#E8E6F0] rounded-xl p-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search team leader, employee code, or project..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E8E6F0] bg-slate-50/50 focus:bg-white focus:outline-hidden focus:border-[#6A00F4] transition"
          />
        </div>

        {/* View Toggle */}
        <div className="flex items-center p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setViewMode('leaders')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === 'leaders'
                ? 'bg-white text-[#6A00F4] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Team Leaders ({teamLeaders.length})
          </button>
          <button
            onClick={() => setViewMode('teams')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              viewMode === 'teams'
                ? 'bg-white text-[#6A00F4] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Project Squads ({projectTeams.length})
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" />
          <p className="mt-3 text-xs font-mono text-slate-400">Loading team intelligence data...</p>
        </div>
      ) : viewMode === 'leaders' ? (
        /* TEAM LEADERS VIEW */
        filteredLeaders.length === 0 ? (
          <div className="bg-white border border-[#E8E6F0] rounded-2xl p-12 text-center">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-700">No Team Leaders Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              No designated team leaders match your search query. Ensure employees are assigned the Team Leader role.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredLeaders.map((tl) => (
              <div
                key={tl.id}
                className="bg-white border border-[#E8E6F0] rounded-2xl p-6 shadow-xs hover:border-[#6A00F4] transition flex flex-col justify-between"
              >
                <div>
                  {/* Leader Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-[#6A00F4] to-[#D414A5] text-white flex items-center justify-center font-bold text-base shadow-xs">
                        {tl.fullName?.[0] || 'T'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-base text-[#17172B]">{tl.fullName}</h3>
                          <span className="text-[10px] font-mono font-bold text-[#6A00F4] bg-purple-50 border border-purple-100 px-2 py-0.5 rounded-md">
                            {tl.employeeCode}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 font-medium">{tl.email}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          {tl.designation} &bull; {tl.department}
                        </p>
                      </div>
                    </div>

                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {tl.status}
                    </span>
                  </div>

                  {/* Summary Metric Counters */}
                  <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                        Assigned Projects
                      </span>
                      <span className="text-base font-bold text-[#17172B] mt-0.5 block">
                        {tl.assignedProjects?.length || 0}
                      </span>
                      <span className="text-[10px] text-slate-500">Authorized for execution</span>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-3">
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                        Squads Established
                      </span>
                      <span className="text-base font-bold text-[#6A00F4] mt-0.5 block">
                        {tl.ledTeams?.length || 0}
                      </span>
                      <span className="text-[10px] text-slate-500">Active project delivery units</span>
                    </div>
                  </div>

                  {/* Assigned Projects List */}
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
                      <span>Assigned Project Portfolio</span>
                      <span className="text-[11px] font-normal text-slate-400">
                        {tl.assignedProjects?.length || 0} active
                      </span>
                    </h4>

                    {(!tl.assignedProjects || tl.assignedProjects.length === 0) ? (
                      <div className="p-3 bg-amber-50/60 border border-amber-100 rounded-xl text-center">
                        <p className="text-[11px] text-amber-700 font-medium">
                          No projects currently assigned to this Team Leader.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {tl.assignedProjects.map((p, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 flex items-center justify-between text-xs"
                          >
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-[#17172B]">{p.projectName}</span>
                                <span className="text-[10px] font-mono text-slate-500">({p.projectCode})</span>
                              </div>
                              <span className="text-[10px] text-slate-400">
                                Client: {p.clientName || 'Direct Engagement'} &bull; Role: {p.role}
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-purple-50 text-[#6A00F4] border border-purple-100">
                              {p.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Active Squads List */}
                  {tl.ledTeams?.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        Led Delivery Squads
                      </h4>
                      <div className="space-y-1.5">
                        {tl.ledTeams.map((team) => (
                          <div
                            key={team.teamId}
                            className="p-2 rounded-lg bg-purple-50/40 border border-purple-100 flex items-center justify-between text-xs"
                          >
                            <span className="font-semibold text-slate-800">{team.teamName}</span>
                            <span className="text-[11px] font-bold text-[#6A00F4]">
                              {team.membersCount} Members
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Card Action */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Leader Identity &bull; {tl.department}
                  </span>
                  <button
                    onClick={() => handleOpenAssignModal(tl.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6A00F4] hover:text-[#5800cc] transition"
                  >
                    <span>+ Assign Another Project</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* PROJECT SQUADS VIEW */
        filteredTeams.length === 0 ? (
          <div className="bg-white border border-[#E8E6F0] rounded-2xl p-12 text-center">
            <Layers className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-700">No Project Squads Formed Yet</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              Once Team Leaders form specialized delivery units for assigned projects, their squad data and member allocations will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeams.map((team) => (
              <div
                key={team.id}
                className="bg-white border border-[#E8E6F0] rounded-2xl p-5 shadow-xs hover:border-[#6A00F4] transition flex flex-col justify-between"
              >
                <div>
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
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {team.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-3 line-clamp-2">
                    {team.description || 'Dedicated agile delivery squad for corporate milestones.'}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Team Leader</span>
                      <p className="text-xs font-bold text-slate-700">
                        {team.teamLeader?.user?.firstName} {team.teamLeader?.user?.lastName}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Squad Size</span>
                      <p className="text-xs font-bold text-[#6A00F4]">
                        {team.members?.length || 0} Members
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {team.members?.map((m) => (
                      <span
                        key={m.id}
                        className="text-[10px] bg-slate-50 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md font-medium"
                      >
                        {m.employee?.user?.firstName} ({m.responsibility.replace(/_/g, ' ')})
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    {team.startDate ? `Started ${new Date(team.startDate).toLocaleDateString()}` : 'Active Delivery'}
                  </span>
                  <Link
                    href={`/${companySlug}/project-manager/project-teams/${team.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6A00F4] hover:text-[#5800cc] transition"
                  >
                    <span>Squad Workspace</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* ASSIGN PROJECT TO TEAM LEADER MODAL */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Assign Project to Team Leader"
        subtitle="Authorize a designated Team Leader to take ownership and lead delivery on a client project."
        size="lg"
      >
        <form onSubmit={handleAssignProjectToLeader} className="space-y-4">
          {/* Team Leader Select */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Team Leader *
            </label>
            <CustomSelect
              value={selectedTLId}
              onChange={setSelectedTLId}
              options={teamLeaders.map((tl) => ({
                value: tl.id,
                label: `${tl.fullName} (${tl.employeeCode}) - ${tl.assignedProjects?.length || 0} active projects`
              }))}
            />
          </div>

          {/* Project Select */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Select Authorized Project *
            </label>
            <CustomSelect
              value={selectedProjectId}
              onChange={setSelectedProjectId}
              options={authorizedProjects.map((p) => ({
                value: p.id,
                label: `${p.projectCode} - ${p.name}`
              }))}
            />
          </div>

          {/* Optional Squad Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Initial Squad Name (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Core Execution Squad, Frontend Sprint Team"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#6A00F4]"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              If provided, automatically establishes a dedicated project team led by this leader.
            </p>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Assignment Notes / Scope (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Provide delivery milestones, architectural guidelines, or sprint goals..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-hidden focus:border-[#6A00F4]"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAssignModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-[#6A00F4] hover:bg-[#5800cc] text-white text-xs font-semibold shadow-xs disabled:opacity-50 transition"
            >
              {isSubmitting ? 'Assigning Project...' : 'Confirm Assignment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
