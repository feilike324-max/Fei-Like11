import React, { useState } from 'react';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';

interface Column {
  key: string;
  label: string;
  format?: 'currency' | 'status' | 'badge' | 'text';
}

interface DataGridProps {
  columns: Column[];
  records: any[];
  searchPlaceholder?: string;
  currencySymbol?: string;
  onRowClick?: (record: any) => void;
}

export default function DataGrid({
  columns,
  records,
  searchPlaceholder = '搜索...',
  currencySymbol = '€',
  onRowClick,
}: DataGridProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const filtered = records.filter((r) => {
    return Object.values(r).some(
      (val) => val && String(val).toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const paginated = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div id="datagrid-container" className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-xs">
      <div className="p-4 border-b border-neutral-100 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-100 text-neutral-600 font-semibold">
              {columns.map((col) => (
                <th key={col.key} className="p-4 font-medium uppercase tracking-wider text-xs">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {paginated.length > 0 ? (
              paginated.map((row, idx) => (
                <tr
                  key={row.id || idx}
                  onClick={() => onRowClick && onRowClick(row)}
                  className={`hover:bg-neutral-50/50 transition duration-150 ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {columns.map((col) => {
                    const value = row[col.key];
                    return (
                      <td key={col.key} className="p-4 text-neutral-700">
                        {col.format === 'currency' ? (
                          <span className="font-medium text-neutral-900">
                            {currencySymbol}
                            {(typeof value === 'number' ? value : 0).toFixed(2)}
                          </span>
                        ) : col.format === 'status' ? (
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                              value === 'active' || value === 'paid' || value === 'fulfilled'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                : value === 'draft' || value === 'pending'
                                ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                : 'bg-neutral-50 text-neutral-700 border border-neutral-100'
                            }`}
                          >
                            {value}
                          </span>
                        ) : (
                          <span>{value !== undefined ? String(value) : '-'}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="p-8 text-center text-neutral-400 text-sm">
                  没有找到符合条件的记录
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="p-4 border-t border-neutral-100 flex items-center justify-between text-sm text-neutral-500 bg-neutral-50/50">
          <span>
            显示 {(currentPage - 1) * itemsPerPage + 1} -{' '}
            {Math.min(currentPage * itemsPerPage, filtered.length)} 条记录，共 {filtered.length} 条
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1 px-2.5 border border-neutral-200 rounded-md hover:bg-neutral-100 disabled:opacity-50 disabled:hover:bg-transparent cursor-pointer transition text-xs font-medium"
            >
              <ChevronLeft className="h-3.5 w-3.5 inline mr-0.5" /> 上一页
            </button>
            <span className="mx-2 font-medium text-neutral-800">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1 px-2.5 border border-neutral-200 rounded-md hover:bg-neutral-100 disabled:opacity-50 disabled:hover:bg-transparent cursor-pointer transition text-xs font-medium"
            >
              下一页 <ChevronRight className="h-3.5 w-3.5 inline ml-0.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
