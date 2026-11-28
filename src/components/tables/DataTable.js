'use client';

export function DataTable({ columns, data, isLoading, emptyMessage = 'No records found' }) {
  if (isLoading) {
    return (
      <div className="w-full bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-2xl p-8 text-center text-sm text-[#71718A]">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-6 h-6 border-2 border-[#6A00F4]/20 border-t-[#6A00F4] rounded-full animate-spin" />
          <span>Loading data...</span>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="w-full bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-2xl p-8 text-center text-sm text-[#71718A]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden bg-white dark:bg-[#14132B] border border-[#E8E6F0] dark:border-[#262447] rounded-2xl shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-[#17172B] dark:text-slate-200">
          <thead className="bg-[#F7F7FB] dark:bg-[#101025] border-b border-[#E8E6F0] dark:border-[#262447] text-[11px] font-semibold uppercase text-[#71718A] dark:text-[#9E9DB5] tracking-wider">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className="px-5 py-3.5 font-semibold">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E6F0]/60 dark:divide-[#262447]/60 font-sans">
            {data.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-[#F2EAFE]/40 dark:hover:bg-[#21163B]/50 transition">
                {columns.map((col, colIdx) => (
                  <td key={colIdx} className="px-5 py-3.5 whitespace-nowrap">
                    {col.accessor ? (typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]) : null}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
