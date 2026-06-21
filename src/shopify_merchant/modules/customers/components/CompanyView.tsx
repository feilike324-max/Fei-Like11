import React from 'react';
import { Building2, Plus, ArrowUpRight } from 'lucide-react';
import { useCompanyStore } from '../../../stores/companyStore';

interface CompanyViewProps {
  onSelectCustomer: (id: string) => void;
}

export default function CompanyView({ onSelectCustomer }: CompanyViewProps) {
  const { companies } = useCompanyStore();

  return (
    <div className="space-y-4 animate-fadeIn text-left">
      <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
        <div>
          <h3 className="text-sm font-bold text-neutral-800 flex items-center gap-1.5">
            <Building2 className="h-4 w-4 text-neutral-400" />
            B2B 企业客户联合管理 (Companies)
          </h3>
          <p className="text-xs text-neutral-500">统一掌管多地点、可延期付款、享受特别专属零售折率的大客户档案。</p>
        </div>
        <button
          onClick={() => alert('已进入 B2B 企业建档引导页面')}
          className="inline-flex items-center gap-1 px-2.5 py-1 bg-neutral-150 hover:bg-neutral-200 border border-neutral-200 text-neutral-700 text-xs font-bold rounded-md cursor-pointer transition"
        >
          <Plus className="h-3.5 w-3.5" /> 建立新企业档
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {companies.map((co) => (
          <div key={co.id} className="bg-white border border-neutral-200 rounded-xl p-5 hover:shadow-sm transition flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                  {co.paymentTerms || 'Net 30'}
                </span>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded">
                  {co.discountRate ? `折率 ${(co.discountRate * 10).toFixed(1)} 折` : '无特优折扣'}
                </span>
              </div>
              <h4 className="text-sm font-bold text-neutral-900 mb-1">{co.name}</h4>
              <p className="text-xs text-neutral-400 mb-4">总部位置: {co.location || '大陆'}</p>
            </div>
            
            <button
              onClick={() => {
                // Peek some customer tied
                onSelectCustomer('1');
              }}
              className="w-full inline-flex items-center justify-center gap-1 py-1.5 border border-dashed border-neutral-200 rounded-lg hover:border-indigo-400 hover:bg-neutral-50 text-neutral-600 text-xs font-bold transition"
            >
              透视 B2B 关键采购对接人
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
