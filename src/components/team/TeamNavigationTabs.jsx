import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, CheckSquare } from 'lucide-react';
import { extractCompanySlugFromPath } from '@/utils/companyHelper';

export function TeamNavigationTabs({ activeTab = 'project-teams' }) {
  const pathname = usePathname();
  const companySlug = extractCompanySlugFromPath(pathname) || 'freelance-tech';
  const isPm = pathname?.includes('/project-manager');
  const roleBase = isPm ? 'project-manager' : 'team-leader';

  const tabs = [
    {
      id: 'project-teams',
      label: 'Project Teams',
      href: `/${companySlug}/${roleBase}/team`,
      icon: Users,
      description: 'Dedicated teams for assigned projects'
    },
    {
      id: 'assignments',
      label: 'Project Assignments',
      href: `/${companySlug}/${roleBase}/assignments`,
      icon: CheckSquare,
      description: 'Manage employee responsibilities & milestones'
    }
  ];

  return (
    <div className="flex flex-wrap items-center gap-2 border-b border-[#E8E6F0] pb-3 mb-6">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <Link
            key={tab.id}
            href={tab.href}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              isActive
                ? 'bg-[#6A00F4] text-white shadow-sm shadow-[#6A00F4]/20'
                : 'bg-white text-slate-600 hover:text-[#6A00F4] hover:bg-purple-50/50 border border-[#E8E6F0]'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
