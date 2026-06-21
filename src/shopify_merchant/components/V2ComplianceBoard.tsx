import React, { useState, useMemo } from "react";
import { Search, ChevronDown, ChevronUp, Cpu, Database, AlertCircle, FileCode, CheckCircle, Copy, Check } from "lucide-react";

interface RuleItem {
  id: number;
  title: string;
  category: "database" | "domain" | "infra" | "code";
  badge: string;
  desc: string;
  benefit: string;
  snippet: string;
}

const RULES_DATA: RuleItem[] = [
  {
    id: 1,
    title: "Monorepo 多项目架构方案",
    category: "infra",
    badge: "WORKSPACES",
    desc: "将 apps/ (admin, merchant, storefront, checkout) 与 services/、packages/ 进行物理隔离，并依托 packages 进行类型共用。",
    benefit: "从源头上消除 Vite 大单体代码，支持前台、商家端、结账端并行物理部署与独立升级。",
    snippet: `// root package.json
{
  "name": "deepay-v2-monorepo",
  "private": true,
  "version": "2.0.0",
  "workspaces": [
    "apps/*",
    "services/*",
    "packages/*"
  ],
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev",
    "lint": "eslint ."
  }
}`
  },
  {
    id: 2,
    title: "DDD 领域模型设计边界",
    category: "domain",
    badge: "DDD ALIGN",
    desc: "每个领域 (Product, Order, Inventory, Customer, Payment) 改为独立子目录，包含 domain (内涵实体、值对象、事件、仓储契约)、application、infrastructure 及 presentation 四层切片。",
    benefit: "彻底排除杂交代码依赖，业务演进边界明确，可无缝平移至独立微服务。",
    snippet: `// modules/product/index.ts
// Product Domain module boundary
export * from "./domain/entities/Product";
export * from "./domain/value-objects/Sku";
export * from "./domain/repositories/IProductRepository";
export * from "./application/commands/CreateProductHandler";`
  },
  {
    id: 3,
    title: "后端完全物理脱离 React",
    category: "domain",
    badge: "REST / GRAPHQL",
    desc: "React 页面绝不存在直接拼接 SQL 或者是直接抓取数据库的越权操作。底层一并收拢进服务层 API，前端通过 SDK 规范查询。",
    benefit: "极力强化敏感 API 安全性，解决敏感支付秘钥或数据库指针被前台盗取的安全隐患。",
    snippet: `// services/product-service/presentation/controller/ProductController.ts
import { Request, Response } from "express";
import { CreateProductUseCase } from "../../application/commands/CreateProductUseCase";

export class ProductController {
  constructor(private useCase: CreateProductUseCase) {}

  async create(req: Request, res: Response) {
    const dto = req.body;
    const result = await this.useCase.execute(dto);
    return res.status(201).json({ success: true, data: result });
  }
}`
  },
  {
    id: 4,
    title: "正规数据库建模标准",
    category: "database",
    badge: "PSQL + PRISMA",
    desc: "每张业务表强制实现六大审计元字段：id, tenant_id, created_at, updated_at, deleted_at (软删除), version (乐观锁版本号)。",
    benefit: "防止任何业务数据遭遇物理硬删除导致的信息链断开，支持高效高容灾的审计历史流追踪。",
    snippet: `// packages/database/schema.ts
export interface BaseEntity {
  id: string; // BigInt / UUID
  tenant_id: string; // The workspace identifier
  created_at: Date;
  updated_at: Date;
  deleted_at: Date | null; // NULL indicates record is alive
  version: number; // Optimistic locking
}`
  },
  {
    id: 5,
    title: "严密的数据层多租户隔离",
    category: "database",
    badge: "MULTI-TENANT",
    desc: "每一表实体一律灌注 tenant_id 店铺隔离标识。ORM 层面必须设定切面中间件拦截，强制全表查询自动附带 tenant_id = currentTenantId 拦截语句。",
    benefit: "杜绝因任何开发失误导致的跨界非法越权查询（越权脏读漏写），支持多店铺极速平滑物理隔离和海量商户并发。",
    snippet: `// packages/database/middleware/tenant-interceptor.ts
import { Prisma } from "@prisma/client";

export const prismaTenantInterceptor: Prisma.Middleware = async (params, next) => {
  if (params.model && ["Product", "Order", "Customer", "Inventory"].includes(params.model)) {
    params.args = params.args || {};
    params.args.where = params.args.where || {};
    
    // Auto-inject current working tenant context id securely
    const currentTenantId = TenantContext.getTenantId();
    if (currentTenantId) {
      params.args.where.tenant_id = currentTenantId;
    }
  }
  return next(params);
};`
  },
  {
    id: 6,
    title: "统一抽象化支付 Provider 契约",
    category: "domain",
    badge: "PAYMENT PROVIDER",
    desc: "将复杂的物理支付 SDK 抽象为领域契约 Layer。禁止在订单流程直接耦合 Stripe 类 SDK，只通过 PaymentProvider 适配器支持多支付通道切换。",
    benefit: "商户可任意激活 Stripe, Adyen, PayPal, Alipay，无需再次停机重构整体底层下单链路。",
    snippet: `// services/payment-service/domain/PaymentProvider.ts
export interface PaymentTransaction {
  transactionId: string;
  amount: number;
  currency: string;
  status: "SUCCESS" | "FAILED" | "PENDING";
}

export interface PaymentProvider {
  initialize(config: any): void;
  capture(amount: number, currency: string, tenantId: string): Promise<PaymentTransaction>;
  refund(transactionId: string, amount: number, tenantId: string): Promise<boolean>;
}`
  },
  {
    id: 7,
    title: "库存彻底脱离商品聚合",
    category: "domain",
    badge: "INVENTORY RESERVE",
    desc: "将库存、锁仓、地理多仓与主 Product 彻底剥离解耦。独立实现 Warehouse、InventoryReservation 及 StockMovement 流转。",
    benefit: "防止高并发活动下虚超、库存超卖、乱扣费，支持跨国、多仓库分发与实物在库流水精准追踪。",
    snippet: `// services/inventory-service/domain/InventoryReservation.ts
export interface InventoryReservation {
  id: string;
  tenantId: string;
  sku: string;
  warehouseCode: string;
  quantityReserved: number;
  orderId: string;
  expiresAt: Date; // Automated redis TTL fallback
}`
  },
  {
    id: 8,
    title: "订单全面强制采用状态机",
    category: "domain",
    badge: "STATE MACHINE",
    desc: "不允许引入各种交叠的 isPaid, isShipped 独立布尔标识去混合表达订单动态。收紧收窄到统一 OrderState 节点控制扭转。",
    benefit: "消除并发冲突或人工异常操作带来不合理矛盾状态（如：未付钱却打出了发货单极高危安全生产事件）。",
    snippet: `// services/order-service/domain/OrderStateMachine.ts
export type OrderState = "Draft" | "Pending" | "Paid" | "Processing" | "Packed" | "Shipped" | "Delivered" | "Completed" | "Cancelled" | "Refunded";

export const STATE_TRANSITIONS: Record<OrderState, OrderState[]> = {
  Draft: ["Pending", "Cancelled"],
  Pending: ["Paid", "Cancelled"],
  Paid: ["Processing", "Refunded"],
  Processing: ["Packed", "Refunded"],
  Packed: ["Shipped", "Refunded"],
  Shipped: ["Delivered", "Refunded"],
  Delivered: ["Completed", "Refunded"],
  Completed: [],
  Cancelled: [],
  Refunded: []
};`
  },
  {
    id: 9,
    title: "高并发 Checkout 结账应用独立",
    category: "infra",
    badge: "STANDALONE CHECKOUT",
    desc: "结账支付链路对响应耗时和突发 QPS 请求及其苛刻，因此将 checkout 拆分为单独轻量级高效率应用运行。",
    benefit: "防止商户搞大促、网红带货爆单时直接冲垮商城前台浏览页面，将大负荷集中到结账独立集群解决。",
    snippet: `// apps/checkout/server.ts
// Independent Node process tuned for high concurrency checkout creation,
// shipping rates lookup, tax calculations and atomic temporary inventory locking.`
  },
  {
    id: 10,
    title: "Shopify 思想 Theme 独立",
    category: "infra",
    badge: "THEME SECTIONS",
    desc: "前端模版改为完全独立的 Section、Block、Template 和 Assets。支持类似 Shopify Theme 的自由动态堆叠和渲染。",
    benefit: "解耦网站视觉，让商家用户可以在中台编辑器里直观可视化拽拉装修页面，免写任何代码。",
    snippet: `// themes/dawn/sections/hero-banner.json
{
  "name": "Featured Hero Banner",
  "settings": [
    { "id": "heading", "type": "text", "label": "Banner Title" },
    { "id": "cta_url", "type": "url", "label": "Button Link" }
  ],
  "blocks": [
    { "type": "image", "limit": 3 }
  ]
}`
  },
  {
    id: 11,
    title: "CMS 页面内容独立管理",
    category: "domain",
    badge: "CMS ENGINE",
    desc: "将常见政策、博客、导航栏菜单、页面多语信息剥离，统一纳入 cms-service 服务端集中渲染和元配置同步。",
    benefit: "禁止将联系我们、隐私等网站内容硬编码写死在 React 组件中，降低后续语言本地化配置的工作量。",
    snippet: `// services/cms-service/domain/CmsPage.ts
export interface CmsPage {
  id: string;
  tenantId: string;
  slug: string; // e.g. "about-us"
  translations: Record<string, { title: string; bodyHtml: string; }>;
  isActive: boolean;
}`
  },
  {
    id: 12,
    title: "搜索解耦自研 Elasticsearch 映射",
    category: "domain",
    badge: "ELASTICSEARCH",
    desc: "店内全站搜索、商品建议自动纠错及分类筛选不再使用 SQL Like，改为独立 search-service 服务支撑并双向自动同步索引。",
    benefit: "万级产品一毫秒极速自动筛选，不给数据库主库产生检索索引负担，极大提升网店转化率。",
    snippet: `// services/search-service/routes/search.ts
// Dynamic search route proxies client query over highly optimized Elasticsearch cluster
export async function searchProducts(tenantId: string, q: string, tags: string[]) {
  const query = {
    bool: {
      must: [{ match: { title: q } }],
      filter: [{ term: { tenant_id: tenantId } }]
    }
  };
  return esClient.search({ index: "deepay-products", body: { query } });
}`
  },
  {
    id: 13,
    title: "独立 AI Service 外设服务",
    category: "domain",
    badge: "GEMINI API SDK",
    desc: "搭建独立封装的 services/ai-service 外设层。调用 Google/GenAI TS SDK 统一提供文本 SEO、机器商品描述及小语种翻译流。",
    benefit: "不将费时的 AI 交互混入支付流程，确保下单底层永远高速敏捷。",
    snippet: `// services/ai-service/GeminiAiAgent.ts
import { GoogleGenAI } from "@google/genai";

export class GeminiAiAgent {
  private ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  async writeProductCopy(keywords: string[]): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: \`Please write a highly attractive shopify copy for product keywords: \${keywords.join(", ")}\`
    });
    return response.text || "";
  }
}`
  },
  {
    id: 14,
    title: "高并发事件驱动 Kafka 总线",
    category: "infra",
    badge: "KAFKA BROADCAST",
    desc: "创建 unified events 包。核心事件如 OrderCreated, PaymentSucceeded 经由 Kafka 广播触发，防止各服务依赖缠绕。",
    benefit: "实现彻底松耦合。例如：当下单完成后，不需要订单模块主动去通知库存和邮件，由总线发布后，对应的观察子服务自主拉起响应。",
    snippet: `// packages/events/event-bus.ts
export interface EventEnvelope<T> {
  eventId: string;
  topic: string;
  tenantId: string;
  timestamp: Date;
  data: T;
}

export class DomainEventBus {
  static async publish<T>(envelope: EventEnvelope<T>) {
    console.log(\`[Kafka Producer] Event sent to topic \${envelope.topic}...\`);
    // Connect to actual Kafka cluster transport stream securely
  }
}`
  },
  {
    id: 15,
    title: "RBAC & 多店铺鉴权体系",
    category: "domain",
    badge: "SECURITY RBAC",
    desc: "将用户账号权限独立为 auth-service，内置多租户拦截机制，划分 PlatformAdmin, MerchantOwner, Manager, Staff, Customer 权限矩阵。",
    benefit: "严格保护商家后台不被非法侵入，员工操作路径均可凭证核对审计，防止任何内控泄密。",
    snippet: `// services/auth-service/domain/RbacGuard.ts
export type PermissionScope = "products:write" | "orders:fulfill" | "billing:manage";

export class RbacGuard {
  static hasPermission(role: string, scope: PermissionScope): boolean {
    const permissions: Record<string, PermissionScope[]> = {
      MerchantOwner: ["products:write", "orders:fulfill", "billing:manage"],
      Manager: ["products:write", "orders:fulfill"],
      Staff: ["orders:fulfill"]
    };
    return permissions[role]?.includes(scope) || false;
  }
}`
  },
  {
    id: 16,
    title: "高标准 TypeScript 全覆盖规范",
    category: "code",
    badge: "STRICT TYPE",
    desc: "全仓库代码一律覆盖 ESLint 以及严格 TypeScript 配置，全面杜绝 any 等松垮不合规变量注入。",
    benefit: "杜绝在生产中出现 Undefined / Null pointer 类型的非预期崩溃，提升架构整体健壮度。",
    snippet: `// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "forceConsistentCasingInFileNames": true
  }
}`
  },
  {
    id: 17,
    title: "现代化生产级技术栈堆叠",
    category: "infra",
    badge: "STABLE TECH",
    desc: "主推 NetJS/React/TS/Tailwind 设计，后端核心骨干推荐 NestJS、Prisma、Redis 缓存框架及 Prometheus 监控系统。",
    benefit: "选用国际大厂成熟高流动性的标准方案，支持快速水平招募，工程底座扩展性强。",
    snippet: `// Dockerfile
FROM node:22-alpine AS base
WORKDIR /app
COPY . .
RUN npm install -g pnpm && pnpm install --frozen-lockfile
RUN pnpm run build`
  },
  {
    id: 18,
    title: "高轻度服务器 Zustand 状态库",
    category: "code",
    badge: "ZUSTAND STATE",
    desc: "杜绝臃肿沉重的传统 Redux 或各种繁琐配置方案。仅依托轻量原子级 Zustand 来维护中台各面板的内存状态共享域。",
    benefit: "写法简单，数据更新反应极其敏捷，减少过剩的 HMR 数据闪烁或反应迟钝。",
    snippet: `// packages/shared/useCommerceStore.ts
import { createStore } from "zustand";

interface CommerceState {
  currentStore: string | null;
  setStore: (id: string) => void;
}

export const useCommerceStore = createStore<CommerceState>((set) => ({
  currentStore: null,
  setStore: (id) => set({ currentStore: id }),
}));`
  },
  {
    id: 19,
    title: "无复制 UI Component 依赖包",
    category: "code",
    badge: "SHARED UI COMP",
    desc: "所有通用输入框、布局骨骼、配色卡片集中至 packages/ui 开发，各应用 apps/* 绝不能自行多路复制重叠代码。",
    benefit: "维护一处即可同时改变前台及商家端全局的视觉呈现体例，真正做到 UI 层面原子级内聚。",
    snippet: `// packages/ui/Badge.tsx
import React from 'react';

export const EnterpriseBadge = ({ text, color = "indigo" }: { text: string, color?: string }) => (
  <span className={\`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-\${color}-500/10 text-\${color}-400 border border-\${color}-500/20 shadow-xs\`}>
    {text}
  </span>
);`
  },
  {
    id: 20,
    title: "统一轻量级专属 SDK 库",
    category: "code",
    badge: "DEEPAY SDK",
    desc: "所有的前台与管理后台一律拒绝裸奔式发起 fetch 发送字符串查询，系统集成一并包裹封装于 packages/sdk 之中提供强类型函数。",
    benefit: "接口路由一旦在中台微调发生变动，只需要在一处 SDK 中调整即可自动全剧拉通类型校验。",
    snippet: `// packages/sdk/client.ts
import { DeepayClient } from "./api-client";

export const sdk = new DeepayClient({
  endpoint: process.env.NEXT_PUBLIC_DEEPAY_EDGE_URL || "https://api.deepay.io",
  headers: {
    "X-Deepay-Tenant-ID": "tenant_italy_prestige_1"
  }
});`
  },
  {
    id: 21,
    title: "全站统一集中配置管理器",
    category: "code",
    badge: "CENTRAL CONFIG",
    desc: "拒绝在各个零散工程里书写混乱的 config.ts，将各种第三方 API 回调、全局超时等汇总集中存放于 packages/config 中统一读取。",
    benefit: "配置全站仅一处是真理，避免因某些细微秘钥拼写漏掉导致后台报错崩溃。",
    snippet: `// packages/config/workspace-config.ts
export const workspaceConfig = {
  db: {
    poolSize: parseInt(process.env.DB_POOL_SIZE || "20", 10),
    timeoutMs: 15000,
  },
  security: {
    jwtExpiry: "1d",
    bcryptSaltRounds: 12
  }
};`
  },
  {
    id: 22,
    title: "高精度全站请求 Logging 审计流",
    category: "code",
    badge: "TRACE AUDIT",
    desc: "封装统一 logger，每一次请求在中间件内自动生成唯一的 TraceId 及 RequestId。将全部数据库变动及特许权核发全量登记审计库。",
    benefit: "在分布式微服务和海量商用集群下可极速依凭 Request-ID 拦截全链路行为追踪，防止纠纷扯皮。",
    snippet: `// packages/logger/unified-logger.ts
export function formatAuditLog(traceId: string, operator: string, action: string, detail: string) {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    traceId,
    operator,
    action,
    detail
  });
}`
  },
  {
    id: 23,
    title: "三层高覆盖率核心测试防护",
    category: "code",
    badge: "UNIT + INTEGRATION",
    desc: "必须引入 Unit Test (单元测试)、Integration Test (集成测试订单生命周期) 及 E2E 结账模拟测试防御缺陷演进。",
    benefit: "在新上线功能或紧急热更时，杜绝因无休止的未知改动触发其他领域连锁坏账断流。",
    snippet: `// services/order-service/__tests__/state-machine.test.ts
import { OrderStateMachine } from "../state-machine";

describe("OrderStateMachine", () => {
  it("should block direct invalid jump from Draft to Paid without checkout", () => {
    expect(() => OrderStateMachine.performTransition("Draft", "Paid")).toThrow();
  });
});`
  },
  {
    id: 24,
    title: "现代化生产容器 Kubernetes 部署",
    category: "infra",
    badge: "DOCKER + HELM",
    desc: "编写完备的 Dockerfile、docker-compose、以及多微服务自动部署的 Helm charts，实现真正的生产级一秒扩展。",
    benefit: "支持将每个微服务及全套业务流在阿里云、华为云、AWS极速快速一键拉起集群，杜绝各种环境差异报错。",
    snippet: `# infrastructure/kubernetes/deployment-values.yaml
replicaCount: 3
image:
  repository: deepay/order-service
  tag: "v2.0"
resources:
  limits:
    cpu: 1000m
    memory: 1024Mi`
  },
  {
    id: 25,
    title: "Husky + Lint-staged 代码准入Git拦截",
    category: "code",
    badge: "HUSKY GATE",
    desc: "使用 commitlint 以及 git-hooks。在每次 git commit 或 push 时，自动触发代码格式对齐测试和单元检测校验拦截。",
    benefit: "真正杜绝开发人员在夜间加班疲劳时提交带有 TypeScript 报错或无法通过编译的“脏代码”进入主分支。",
    snippet: `// .husky/pre-commit
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

npx lint-staged`
  }
];

export function V2ComplianceBoard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<"all" | "database" | "domain" | "infra" | "code">("all");
  const [expandedId, setExpandedId] = useState<number | null>(4); // Default to keep SQLite/Databases spec open for display!
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleCopy = (id: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredRules = useMemo(() => {
    return RULES_DATA.filter((r) => {
      const matchQuery = 
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.badge.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(r.id) === searchQuery;
      const matchCat = activeCategory === "all" || r.category === activeCategory;
      return matchQuery && matchCat;
    });
  }, [searchQuery, activeCategory]);

  return (
    <div className="space-y-4">
      {/* Search Input and Filter Rails */}
      <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
        {/* Nav Tabs */}
        <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {[
            { id: "all", label: "🔍 所有领域" },
            { id: "database", label: "🗄️ 数据库 / 多租户" },
            { id: "domain", label: "🧩 业务架构 / 领域" },
            { id: "infra", label: "⚡ 基础建设 / Monorepo" },
            { id: "code", label: "💻 代码工程规范" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeCategory === tab.id
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "text-neutral-605 hover:bg-neutral-200 text-neutral-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="relative w-full md:w-72">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-neutral-400">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="text"
            placeholder="搜索25项企业级重构规则..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-2 border border-neutral-200 rounded-xl bg-neutral-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition text-neutral-800"
          />
        </div>
      </div>

      {/* Rules Expandable List */}
      <div className="space-y-2.5 max-h-160 overflow-y-auto pr-1">
        {filteredRules.length > 0 ? (
          filteredRules.map((rule) => {
            const isExpanded = expandedId === rule.id;
            return (
              <div
                key={rule.id}
                className={`border rounded-2xl transition duration-150 overflow-hidden ${
                  isExpanded 
                    ? "border-indigo-205 bg-indigo-50/10 ring-1 ring-indigo-500/10 shadow-xs" 
                    : "border-neutral-200 bg-white hover:bg-neutral-50/50"
                }`}
              >
                {/* Rule Primary Bar */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : rule.id)}
                  className="p-4 flex items-center justify-between gap-4 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-neutral-900 text-white font-extrabold text-[11px] font-mono flex items-center justify-center shrink-0">
                      {rule.id}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs text-neutral-800 tracking-tight">{rule.title}</span>
                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[8px] font-bold font-mono tracking-wider ${
                          rule.category === 'database' ? 'bg-indigo-50 text-indigo-700' :
                          rule.category === 'domain' ? 'bg-emerald-50 text-emerald-700' :
                          rule.category === 'infra' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'
                        }`}>
                          {rule.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 truncate mt-0.5 max-w-xl">{rule.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
                      <CheckCircle className="h-3 w-3" /> 合规 (Compliant)
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-neutral-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-neutral-400" />
                    )}
                  </div>
                </div>

                {/* Expanded Details Pane */}
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-neutral-100 pt-3.5 bg-neutral-50/50 space-y-4 text-xs animate-fadeIn">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Left: Explanations */}
                      <div className="space-y-3 pr-2 border-r border-neutral-100">
                        <div className="space-y-1">
                          <p className="font-bold text-neutral-700">📌 重新架构细则 & 指标</p>
                          <p className="text-neutral-650 leading-relaxed text-[11.5px]">{rule.desc}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-bold text-neutral-700">🚀 架构重构带来的核心效益</p>
                          <p className="text-neutral-600 leading-relaxed text-[11.5px] font-semibold bg-indigo-50/30 p-2.5 rounded-lg border border-indigo-100">
                            {rule.benefit}
                          </p>
                        </div>
                      </div>

                      {/* Right: Code contract viewer */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-bold text-neutral-600 flex items-center gap-1">
                            <FileCode className="h-3.5 w-3.5 text-indigo-500" />
                            DDD 真实生产级 TypeScript 规约演示：
                          </span>
                          <button
                            onClick={() => handleCopy(rule.id, rule.snippet)}
                            className="inline-flex items-center gap-1 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded transition cursor-pointer"
                          >
                            {copiedId === rule.id ? (
                              <>
                                <Check className="h-3 w-3" /> Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" /> Copy Code
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="text-[10px] font-mono text-neutral-100 bg-neutral-900 border border-neutral-850 p-3.5 rounded-xl overflow-x-auto select-all leading-normal max-h-56 shadow-sm">
                          {rule.snippet}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="py-8 text-center text-xs text-neutral-400 flex flex-col items-center justify-center gap-2">
            <AlertCircle className="h-8 w-8 text-neutral-300 animate-spin" />
            <span>没有找到对应的 V2 重构准则，请更换关键字重试。</span>
          </div>
        )}
      </div>
    </div>
  );
}
