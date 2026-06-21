import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Sparkles, AlertCircle } from 'lucide-react';
import { Product } from '../../../types';

interface ProductFormProps {
  productToEdit: Product | null;
  onBack: () => void;
  onSubmit: (formData: any) => void;
}

export default function ProductForm({ productToEdit, onBack, onSubmit }: ProductFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [costPrice, setCostPrice] = useState(0);
  const [inventory, setInventory] = useState(0);
  const [sku, setSku] = useState('');
  const [type, setType] = useState('');
  const [vendor, setVendor] = useState('');
  const [status, setStatus] = useState<'active' | 'draft' | 'archived'>('active');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');
  const [aiGenerating, setAiGenerating] = useState(false);

  useEffect(() => {
    if (productToEdit) {
      setTitle(productToEdit.title || '');
      setDescription(productToEdit.description || '');
      setPrice(productToEdit.price || 0);
      setCostPrice(productToEdit.costPrice || 0);
      setInventory(productToEdit.inventory || 0);
      setSku(productToEdit.sku || '');
      setType(productToEdit.type || '');
      setVendor(productToEdit.vendor || '');
      setStatus(productToEdit.status || 'active');
      setImages(productToEdit.images || []);
    } else {
      // Default placeholder images
      setImages(['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60']);
    }
  }, [productToEdit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      id: productToEdit?.id,
      title,
      description,
      price: Number(price),
      costPrice: Number(costPrice),
      inventory: Number(inventory),
      sku,
      type,
      vendor,
      status,
      images,
    };
    onSubmit(payload);
  };

  const handleAiDescribe = () => {
    if (!title) {
      alert('请先输入商品标题，以便 AI 为您生成描述！');
      return;
    }
    setAiGenerating(true);
    setTimeout(() => {
      setDescription(
        `✨ 智能 AI 生成推荐：这款精心设计的 【${title}】 采用了至臻奢华的亲肤材质打造而成，秉承了极简主义的美学追求。它在设计感与超凡性能之间取得了绝佳的平衡，无论作为日常生活通勤，还是彰显个人独特品味都是无可挑剔的品质之选。支持 V2 多仓冷链极速发货。`
      );
      setAiGenerating(false);
    }, 1200);
  };

  const handleAddImageUrl = () => {
    if (imageUrl) {
      setImages([...images, imageUrl]);
      setImageUrl('');
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4 text-left animate-fadeIn">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer transition"
        >
          <ArrowLeft className="h-4 w-4" /> 返回列表
        </button>
        <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
          {productToEdit ? '编辑产品 V2' : '添加新品 V2'}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-600 uppercase mb-1.5">商品名称 *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="如：立领纯棉休闲打底T恤"
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-neutral-600 uppercase">商品详述</label>
                  <button
                    type="button"
                    onClick={handleAiDescribe}
                    disabled={aiGenerating}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className={`h-3 w-3 ${aiGenerating ? 'animate-spin' : ''}`} />
                    {aiGenerating ? 'AI 文案生成中...' : '使用 AI 撰写文案'}
                  </button>
                </div>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={6}
                  placeholder="请输入商品属性、卖点、尺码明细、洗涤建议以及售后服务标准..."
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Media */}
            <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
              <label className="block text-xs font-bold text-neutral-600 uppercase">商品媒体图片</label>
              <div className="grid grid-cols-4 gap-3">
                {images.map((img, i) => (
                  <div key={i} className="group relative aspect-square rounded-lg border border-neutral-200 overflow-hidden bg-neutral-50">
                    <img src={img} alt={`img-${i}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 bg-red-650 hover:bg-red-700 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition shadow-inner"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="输入商品图片 URL 网址"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="flex-1 px-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 rounded-lg text-sm font-semibold text-neutral-700 transition"
                >
                  添加图片
                </button>
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white border border-neutral-200 rounded-xl p-6">
              <h2 className="text-sm font-bold text-neutral-800 uppercase mb-4 pb-2 border-b border-neutral-100">定价与核算</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-600 uppercase mb-1.5">售价 (EUR)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-neutral-600 uppercase mb-1.5">成本价 (EUR) - 用于核算净利率</label>
                  <input
                    type="number"
                    step="0.01"
                    value={costPrice}
                    onChange={(e) => setCostPrice(Number(e.target.value))}
                    className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-neutral-600 uppercase mb-1.5">公开状态</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden bg-white"
                >
                  <option value="active">已上架 (Active)</option>
                  <option value="draft">草稿 (Draft)</option>
                  <option value="archived">已归档 (Archived)</option>
                </select>
              </div>
            </div>

            {/* Inventory */}
            <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
              <h2 className="text-sm font-bold text-neutral-800 uppercase pb-2 border-b border-neutral-100">库存与标牌 ID</h2>
              <div>
                <label className="block text-xs font-bold text-neutral-600 uppercase mb-1.5">起订/条码 SKU 号</label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="如：TEE-BLK-M"
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-600 uppercase mb-1.5">初始库存数量</label>
                <input
                  type="number"
                  required
                  value={inventory}
                  onChange={(e) => setInventory(Number(e.target.value))}
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Organization */}
            <div className="bg-white border border-neutral-200 rounded-xl p-6 space-y-4">
              <h2 className="text-sm font-bold text-neutral-800 uppercase pb-2 border-b border-neutral-100">归属与组织</h2>
              <div>
                <label className="block text-xs font-bold text-neutral-600 uppercase mb-1.5">商品品类</label>
                <input
                  type="text"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  placeholder="服饰、数码、美妆等"
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neutral-600 uppercase mb-1.5">供应商 / 厂家</label>
                <input
                  type="text"
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  placeholder="如：Deepay Supply Chain"
                  className="w-full px-4 py-2 border border-neutral-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-3 pt-6 border-t border-neutral-200">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 border border-neutral-200 rounded-lg text-sm font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer transition"
          >
            取消
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer transition"
          >
            <Save className="h-4 w-4" />
            保存全部设置
          </button>
        </div>
      </form>
    </div>
  );
}
