import React from 'react';
import { Table, Grid, Filter } from 'lucide-react';

interface ProductsTabsProps {
  productFilter: string;
  setProductFilter: (filter: string) => void;
  filteredCount: number;
  viewMode: 'table' | 'grid';
  setViewMode: (mode: 'table' | 'grid') => void;
}

export default function ProductsTabs({
  productFilter,
  setProductFilter,
  filteredCount,
  viewMode,
  setViewMode,
}: ProductsTabsProps) {
  const tabs = [
    { key: 'all', label: '全部' },
    { key: 'active', label: '已上架' },
    { key: 'draft', label: '草稿' },
    { key: 'archived', label: '已归档' },
  ];

  return (
    <div className="flex items-center justify-between border-b border-neutral-200 pb-px">
      <div className="flex items-center gap-6">
        {tabs.map((tab) => {
          const isSelected = productFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setSetFilter(tab.key)}
              className={`pb-3 text-sm font-semibold relative transition cursor-pointer ${
                isSelected ? 'text-indigo-600' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              {tab.label}
              {isSelected && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
              )}
            </button>
          );

          function setSetFilter(key: string) {
            setProductFilter(key);
          }
        })}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
          共 {filteredCount} 件产品
        </span>
        <div className="h-4 w-px bg-neutral-200" />
        <div className="flex items-center gap-1 border border-neutral-200 rounded-lg p-0.5 bg-neutral-50">
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-md cursor-pointer transition ${
              viewMode === 'table' ? 'bg-white text-neutral-800 shadow-2xs' : 'text-neutral-400 hover:text-neutral-600'
            }`}
            title="表格视图"
          >
            <Table className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-md cursor-pointer transition ${
              viewMode === 'grid' ? 'bg-white text-neutral-800 shadow-2xs' : 'text-neutral-400 hover:text-neutral-600'
            }`}
            title="卡片网格"
          >
            <Grid className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
