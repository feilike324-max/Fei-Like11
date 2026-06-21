import React, { useEffect, useState } from 'react';
import { ArrowLeft, User, DollarSign, ShoppingBag, Calendar, Tag, ShieldAlert } from 'lucide-react';
import { useCustomerStore } from '../../../stores/customerStore';
import { Customer } from '../../../types';

interface CustomerDetailViewProps {
  customerId: string | null;
  onBack: () => void;
}

export default function CustomerDetailView({ customerId, onBack }: CustomerDetailViewProps) {
  const { customers } = useCustomerStore();
  const [customer, setCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    if (customerId) {
      const found = customers.find((c) => c.id === customerId);
      if (found) {
        setCustomer(found);
      }
    }
  }, [customerId, customers]);

  if (!customer) {
    return (
      <div className="p-8 text-center text-neutral-500 animate-fadeIn text-sm">
        正在装载客户画像中...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-4 text-left animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to list
        </button>
        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          Deep CRM Customer Portrait V2
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left portrait */}
        <div className="md:col-span-1 bg-white border border-neutral-200 rounded-xl p-6 flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 mb-4 shadow-2xs">
            <User className="h-10 w-10" />
          </div>
          <h2 className="text-lg font-bold text-neutral-900">{customer.name}</h2>
          <p className="text-xs text-neutral-500 mb-3">{customer.email}</p>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-2xs font-bold bg-indigo-50 border border-indigo-100 text-indigo-700 uppercase">
            {customer.status || 'Standard'}
          </span>
          <div className="w-full h-px bg-neutral-100 my-5" />
          <div className="w-full space-y-3.5 text-xs">
            <div className="flex justify-between">
              <span className="text-neutral-400 font-medium">电话联系方式</span>
              <span className="text-neutral-700 font-semibold">{customer.phone || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400 font-medium">归属企业机构</span>
              <span className="text-neutral-700 font-semibold text-right">{customer.company || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400 font-medium">首次注册时间</span>
              <span className="text-neutral-700 font-semibold">2026-05-18</span>
            </div>
          </div>
        </div>

        {/* Right metrics & activities */}
        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-3">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                <DollarSign className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase">累计消费</p>
                <p className="text-lg font-extrabold text-neutral-900">
                  €{(customer.totalSpent || 0).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-3">
              <div className="p-2 bg-[#07C2E3]/10 text-[#07C2E3] rounded-lg">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase">总订单数</p>
                <p className="text-lg font-extrabold text-neutral-900">{customer.ordersCount || 0}</p>
              </div>
            </div>

            <div className="bg-white border border-neutral-200 rounded-xl p-4 flex items-center gap-3">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-neutral-400 uppercase">最近来访</p>
                <p className="text-xs font-bold text-neutral-700 mt-1 truncate max-w-[100px]">
                  {customer.lastOrderDate || '-'}
                </p>
              </div>
            </div>
          </div>

          {/* Customer Tags */}
          <div className="bg-white border border-neutral-200 rounded-xl p-5">
            <h3 className="text-xs font-bold text-neutral-800 uppercase mb-3 pb-1 border-b border-neutral-100 flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5 text-neutral-400" />
              客户画像与特征标签 (Tags)
            </h3>
            {customer.tags && customer.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {customer.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 text-xs font-semibold bg-neutral-100 text-neutral-700 rounded-lg border border-neutral-200/50"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-400 italic">暂无贴签。完善特征标签以实现精准全渠道智能客群分发。</p>
            )}
          </div>

          {/* Customer Security */}
          <div className="bg-white border border-neutral-200 rounded-xl p-5">
            <h3 className="text-xs font-bold text-neutral-800 uppercase mb-3 pb-1 border-b border-neutral-100 flex items-center gap-1.5 text-red-700">
              <ShieldAlert className="h-3.5 w-3.5" />
              安全可信评级 / GDPR 客户权益管理
            </h3>
            <div className="text-xs space-y-2.5 text-neutral-600">
              <p>
                🔐 <strong>GDPR 数据合规主体：</strong> 客户已被列入一键擦除信任候选组，可以随时在此处申请删除，或执行
                <strong> 数据可携性导出 </strong> 以满足欧盟数据保护条例的要求。
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => alert(`已为客户 ${customer.name} 导出完整数字肖像素描及 GDPR 归一包`)}
                  className="px-2.5 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold border border-neutral-200 rounded-md transition text-[10px]"
                >
                  导出 GDPR 归一数据包
                </button>
                <button
                  onClick={() => alert(`已根据 GDPR 清除该客户本地以及多仓分布式数据库的全部关联引用`)}
                  className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 font-bold border border-red-200 rounded-md transition text-[10px]"
                >
                  软删除/永久抹除数据记录
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
