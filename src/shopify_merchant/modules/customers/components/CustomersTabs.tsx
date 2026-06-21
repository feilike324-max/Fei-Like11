import React from 'react';

interface CustomersTabsProps {
  customerFilter: string;
  setCustomerFilter: (filter: string) => void;
  filteredCount: number;
}

export default function CustomersTabs({
  customerFilter,
  setCustomerFilter,
  filteredCount,
}: CustomersTabsProps) {
  const tabs = [
    { key: 'all', label: '全部客户' },
    { key: 'vip', label: 'VIP客户' },
    { key: 'subscribed', label: '已订阅网络营销' },
  ];

  return (
    <div className="flex items-center justify-between border-b border-neutral-200 pb-px">
      <div className="flex items-center gap-6">
        {tabs.map((tab) => {
          const isSelected = customerFilter === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setCustomerFilter(tab.key)}
              className={`pb-2.5 text-xs font-semibold relative transition cursor-pointer ${
                isSelected ? 'text-indigo-600' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              {tab.label}
              {isSelected && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
      <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
        共匹配到 {filteredCount} 名客户
      </span>
    </div>
  );
}
