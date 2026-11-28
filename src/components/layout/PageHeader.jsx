'use client';

import Link from 'next/link';
import { ChevronRight, Home } from 'lucide-react';

export function Breadcrumbs({ items = [] }) {
  if (items.length === 0) return null;

  return (
    <nav className="flex items-center gap-1.5 text-xs text-[#71718A] dark:text-[#9E9DB5] mb-4">
      <Link href="/dashboard" className="hover:text-[#6A00F4] flex items-center gap-1 transition">
        <Home className="w-3.5 h-3.5" />
      </Link>

      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <div key={index} className="flex items-center gap-1.5">
            <ChevronRight className="w-3.5 h-3.5 text-[#71718A]/60" />
            {isLast || !item.href ? (
              <span className="font-semibold text-[#17172B] dark:text-white">{item.label}</span>
            ) : (
              <Link href={item.href} className="hover:text-[#6A00F4] transition">
                {item.label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}

export function PageHeader({ title, description, breadcrumbs = [], actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E8E6F0] dark:border-[#262447] mb-6">
      <div>
        <Breadcrumbs items={breadcrumbs} />
        <h1 className="text-2xl font-extrabold tracking-tight text-[#17172B] dark:text-white">
          {title}
        </h1>
        {description && (
          <p className="text-xs text-[#71718A] dark:text-[#9E9DB5] mt-1">
            {description}
          </p>
        )}
      </div>

      {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

