import React from 'react';
import { UserPlus, Download, Upload } from 'lucide-react';

interface CustomersHeaderProps {
  onAddClick: () => void;
}

export default function CustomersHeader({ onAddClick }: CustomersHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 className="text-xl font-bold text-neutral-900">客户</h1>
        <p className="text-xs text-neutral-500">管理所有的买家、购买偏好、公司标签和历史花费数据。</p>
      </div>
      <div className="flex items-center gap-2">
        <button className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-neutral-200 text-xs font-semibold rounded-lg text-neutral-700 bg-white hover:bg-neutral-50 cursor-pointer transition">
          <Upload className="h-3.5 w-3.5" /> 导入
        </button>
        <button className="inline-flex items-center gap-1.5 px-2.5 py-1.5 border border-neutral-200 text-xs font-semibold rounded-lg text-neutral-700 bg-white hover:bg-neutral-50 cursor-pointer transition">
          <Download className="h-3.5 w-3.5" /> 导出
        </button>
        <button
          onClick={onAddClick}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm cursor-pointer transition animate-fadeIn"
        >
          <UserPlus className="h-3.5 w-3.5" />
          添加客户
        </button>
      </div>
    </div>
  );
}
