import React from 'react';
import { Plus, Download, Upload } from 'lucide-react';

interface ProductsHeaderProps {
  onAddClick: () => void;
}

export default function ProductsHeader({ onAddClick }: ProductsHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 py-4">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight">产品</h1>
        <p className="text-sm text-neutral-500">管理您的网店商品、定价、多仓变体和库存数量。</p>
      </div>
      <div className="flex items-center gap-2">
        <button className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-200 text-sm font-semibold rounded-lg text-neutral-700 bg-white hover:bg-neutral-50 cursor-pointer transition">
          <Upload className="h-4 w-4" />
          导入
        </button>
        <button className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-200 text-sm font-semibold rounded-lg text-neutral-700 bg-white hover:bg-neutral-50 cursor-pointer transition">
          <Download className="h-4 w-4" />
          导出
        </button>
        <button
          onClick={onAddClick}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer transition"
        >
          <Plus className="h-4 w-4" />
          添加产品
        </button>
      </div>
    </div>
  );
}
