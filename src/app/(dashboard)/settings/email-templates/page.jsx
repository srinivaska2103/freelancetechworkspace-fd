'use client';

import { useState } from 'react';
import { Mail, MessageSquare, CheckSquare, CalendarDays, FolderKanban, Clock } from 'lucide-react';

const TEMPLATES = [
  {
    id: 'chat',
    label: 'Chat Message',
    icon: MessageSquare,
    subject: 'New message from Srinivas K A in Freelance Team',
    title: 'New Chat Message',
    body: 'Srinivas K A sent a message in Freelance Team:',
    highlight: 'Please review the updated project deliverables before 5 PM.',
    cta: 'View Conversation'
  },
  {
    id: 'task',
    label: 'Task Assigned',
    icon: CheckSquare,
    subject: 'Task Assigned: Homepage UI Redesign (Freelance Tech Website)',
    title: 'New Task Assigned',
    body: 'Roshini Durairaj assigned you the task Homepage UI Redesign in Freelance Tech Website.',
    meta: 'Priority: HIGH • Due: 12 Dec 2026',
    cta: 'View Task'
  },
  {
    id: 'leave',
    label: 'Leave Request',
    icon: CalendarDays,
    subject: 'Leave Request (PENDING): Deepa Dharshini – Casual Leave',
    title: 'Leave Request Update',
    body: "Deepa Dharshini's leave request (Casual Leave) is PENDING.",
    meta: 'Dates: 10/12/2026 to 10/12/2026 (0.5 day(s))',
    cta: 'View Leave Request'
  },
  {
    id: 'project',
    label: 'Project Assigned',
    icon: FolderKanban,
    subject: 'Project Assigned: Freelance Tech Website (PRJ-0002)',
    title: 'New Project Assignment',
    body: 'You have been assigned to Freelance Tech Website as Team Leader.',
    meta: 'Timeline: 02 Dec 2026 → 18 Dec 2026',
    cta: 'Open Project'
  },
  {
    id: 'deadline',
    label: 'Project Deadline',
    icon: Clock,
    subject: 'Deadline Reminder: Project "Freelance Tech Website" due 18 Dec 2026',
    title: 'Upcoming Project Deadline',
    body: 'The project Freelance Tech Website (PRJ-0002) is due on 18 Dec 2026.',
    meta: 'Status: IN_PROGRESS • Assigned PM: Srinivas K A',
    cta: 'Open Project'
  }
];

export default function EmailTemplatesPage() {
  const [activeId, setActiveId] = useState('chat');
  const active = TEMPLATES.find((t) => t.id === activeId) || TEMPLATES[0];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#F0E5FF] text-[#873CE8] flex items-center justify-center">
          <Mail className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#211B2C]">Email Templates</h1>
          <p className="text-xs text-[#777281]">
            Mobile-responsive Freelance Tech Workspace notification templates
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-2">
          {TEMPLATES.map((t) => {
            const Icon = t.icon;
            const isSelected = t.id === activeId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveId(t.id)}
                className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#F0E5FF] border-[#873CE8] text-[#702BC5]'
                    : 'bg-white border-[#E9E5EF] text-[#211B2C] hover:bg-[#F8F7FC]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="text-xs font-bold">{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 bg-[#F8F7FC] border border-[#E9E5EF] rounded-2xl p-6">
          <div className="text-[11px] text-[#777281] mb-3">
            <strong>Subject:</strong> {active.subject}
          </div>
          <div className="max-w-lg mx-auto bg-white border border-[#E9E5EF] rounded-xl p-6 space-y-3 shadow-2xs">
            <h2 className="text-base font-bold text-[#211B2C]">{active.title}</h2>
            <p className="text-xs text-[#211B2C]">Hi Team Member,</p>
            <p className="text-xs text-[#211B2C]">{active.body}</p>
            {active.highlight && (
              <div className="bg-[#F8F7FC] border-l-3 border-[#873CE8] p-3 rounded-md text-xs text-[#211B2C]">
                {active.highlight}
              </div>
            )}
            {active.meta && <p className="text-xs text-[#777281]">{active.meta}</p>}
            <div className="pt-2">
              <span className="inline-block px-4 py-2 rounded-lg bg-[#873CE8] text-white text-xs font-bold">
                {active.cta}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
