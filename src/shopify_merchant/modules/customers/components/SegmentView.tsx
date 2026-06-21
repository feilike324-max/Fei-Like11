import React from 'react';
import { Target, Users2, ShieldAlert } from 'lucide-react';
import { useSegmentStore } from '../../../stores/segmentStore';

interface SegmentViewProps {
  onSelectCustomer: (id: string) => void;
}

export default function SegmentView({ onSelectCustomer }: SegmentViewProps) {
  const { segments } = useSegmentStore();

  return (
    <div className="space-y-4 animate-fadeIn text-left">
      <div className="bg-gradient-to-r from-indigo-500/10 to-transparent border border-indigo-200/50 p-4 rounded-xl">
        <h3 className="text-sm font-bold text-indigo-900 flex items-center gap-1.5 mb-1">
          <Target className="h-4 w-4" />
          智能客群细分 (AI Customer Segments)
        </h3>
        <p className="text-xs text-neutral-500">
          通过深度分析客户消费频次 (F)、最近一次购买间隔 (R)、平均订单价值 (M)，多租户引擎已自动完成高维客群切分。这能直接赋能废弃结账挽回邮件等场景。
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {segments.map((seg) => (
          <div key={seg.id} className="bg-white border border-neutral-200 rounded-xl p-5 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-3">
              <span className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                <Users2 className="h-5 w-5" />
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 border border-neutral-200 text-neutral-600">
                {seg.memberCount} 名群体成员
              </span>
            </div>
            <h4 className="text-sm font-bold text-neutral-800 mb-1">{seg.name}</h4>
            <code className="block text-[10px] bg-neutral-50 border border-neutral-150 p-1.5 rounded-md text-neutral-500 font-mono mb-4">
              Query: {seg.query}
            </code>
            <button
              onClick={() => {
                // Return a random or first customer matching criteria
                onSelectCustomer('1');
              }}
              className="w-full py-1.5 text-center bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-700 text-xs font-semibold rounded-lg transition"
            >
              透视该受众群体关联画像
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
