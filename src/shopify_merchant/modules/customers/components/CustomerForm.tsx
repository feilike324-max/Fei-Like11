import React, { useState } from 'react';
import { ArrowLeft, Save, Sparkles } from 'lucide-react';

interface CustomerFormProps {
  onBack: () => void;
  onSubmit: (formData: any) => void;
}

export default function CustomerForm({ onBack, onSubmit }: CustomerFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState('Standard');
  const [tags, setTags] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      id: String(Date.now()),
      name,
      email,
      phone,
      company,
      status,
      tags: tags ? tags.split(',').map((t) => t.trim()) : [],
      ordersCount: 0,
      totalSpent: 0,
      lastOrderDate: '-',
    });
  };

  return (
    <div className="max-w-2xl mx-auto py-4 text-left animate-fadeIn">
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> 返回列表
        </button>
        <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          添加新商家客户 V2
        </span>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-[10px] font-bold text-neutral-600 uppercase mb-1">客户姓名 *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="如：马云"
            className="w-full px-3 py-1.5 border border-neutral-200 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-neutral-600 uppercase mb-1">电子邮件 *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jack.ma@alibaba.com"
              className="w-full px-3 py-1.5 border border-neutral-200 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-neutral-600 uppercase mb-1">联系电话</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+86 138-0000-0000"
              className="w-full px-3 py-1.5 border border-neutral-200 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-bold text-neutral-600 uppercase mb-1">归属公司 (B2B)</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="阿里巴巴网络技术有限公司"
              className="w-full px-3 py-1.5 border border-neutral-200 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-neutral-600 uppercase mb-1">客户层级/Tier</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-3 py-1.5 border border-neutral-200 rounded-lg text-xs focus:outline-hidden bg-white"
            >
              <option value="Standard">标准客户 (Standard)</option>
              <option value="VIP">尊贵 VIP (VIP)</option>
              <option value="Wholesale">批发采购商 (Wholesale)</option>
              <option value="Lapsed">流失预警客 (Lapsed)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-neutral-600 uppercase mb-1">客户分类标签 (英文逗号隔卡)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="杭州, 大客户, 电商, 2026"
            className="w-full px-3 py-1.5 border border-neutral-200 rounded-lg text-xs focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-4 border-t border-neutral-100">
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-1.5 border border-neutral-200 rounded-lg text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer transition"
          >
            取消
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-sm cursor-pointer transition"
          >
            <Save className="h-3.5 w-3.5" /> 保存客户
          </button>
        </div>
      </form>
    </div>
  );
}
