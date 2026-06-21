# Deepay Shopify SaaS V2 企业级重构蓝图 (Monorepo + DDD + 多租户)

本方案作为 **Deepay V2 SaaS** 的企业级工程设计参考与物理代码工程规范。整个框架完全跳出了玩具级/Demo级单页应用的限制，按照真正的 **Shopify Enterprise** 级别微服务与模块化单体架构进行物理隔离与业务逻辑编织。

---

## 一、 系统架构导览 (Directory Map)

项目采用先进的 `pnpm/npm workspaces` 特性实现 **Monorepo** 架构：

```text
deepay/
├── apps/
│   ├── admin/              # [Next.js] SaaS 平台全局统理后台面（处理账单、套餐、用户）
│   ├── merchant/           # [React/Vite] 隔离的商户中台管理面板（也就是我们的核心管理系统）
│   ├── storefront/         # [Next.js SSR] 国际化多币种、多国家快速网店前台
│   └── checkout/           # 独立高内聚解耦结账网关
│
├── services/
│   ├── auth-service/       # 统一 OAuth / RBAC 认证与多重密钥验证
│   ├── tenant-service/     # 租户配置路由与域名定向映射
│   ├── product-service/    # [DDD] 商品 Catalog 编目管理微服务
│   ├── inventory-service/  # [DDD] 高并发多地点 (Locations) 锁仓/释放微服务
│   └── order-service/      # [DDD] 订单全状态机流转控制服务
│
├── packages/
│   ├── database/           # PostgreSQL Drizzle/Prisma 数据模型（强校验 tenant_id）
│   ├── events/             # 事件总线骨架（信封和发布/订阅机制）
│   ├── shared/             # 消息结构规范、加密与常量共享
│   └── types/              # 全局 TypeScript 强类型保护
│
└── infrastructure/         # 生产发布基础设施（Kubernetes, Docker）
```

---

## 二、 核心设计规范实现

### 1. 严格的三级多租户隔离规范 (Multi-Tenant Isolation)
在 `packages/database/schema.ts` 中，所有涉及商业运作的实体表（`stores`, `products`, `orders`, `inventories` 等）均严格包含 `tenant_id` 首层索引：
```sql
CREATE INDEX idx_products_tenant_status ON products (tenant_id, status);
```
在 ORM 层查询时，自动通过全局拦截中间件拼接切面：
```typescript
db.select().from(products).where(
  and(
    eq(products.tenantId, currentTenantId),
    isNull(products.deletedAt)
  )
);
```
此种设计既保证了单租户操作的绝对性能与安全性，又杜绝了跨租户脏读或漏读等安全事故。

### 2. 领域驱动设计领域边界划分 (DDD & CQRS)
以商品域 (`product-service`) 为例，系统实行严格的四层分层：
- **领域层 (Domain Layer)**: 包含核心聚合根 `ProductAggregate`、持久化抽象接口 `IProductRepository` 和领域事件（如 `ProductCreated`）。
- **应用服务层 (Application Layer)**: 接受 `CreateProductCommand` 命令，编排业务流组件，更新领域层。
- **物理基础设施层 (Infrastructure Layer)**: 负责实现具体的 Postgres Drizzle/Prisma 持久化及 S3 存储桶文件管理。
- **表现层 (Presentation Layer)**: 注入 HTTP Gateway 处理器，只处理 JSON 请求解析与首层入参类型校对，绝不插手任何核心业务。

### 3. 解耦事件驱动总线机制 (Event-Driven Topology)
各模块之间禁止跨界直接更改对方的数据库。一切级联修改、统计流水或通知生成均由 `packages/events` 内的 `EventBus` 分发。
例如：
- 订单生成时抛出：`CoreEventTypes.ORDER_CREATED`
- 订单支付时抛出：`CoreEventTypes.ORDER_PAID`
- 库存控制服务监听以上事件后，自动执行原子级锁仓与扣款计算。在主流程中不留任何显式调用，保证各个微服务的零直接耦合度。

---

## 三、 企业级组件开发规范

1. **强TS多维度安全验证**: 所有业务实体和传参均使用严格的 TypeScript Interface。严禁使用 `any`。
2. **两阶段防超卖库存锁**: 每次客户起草结账，库存域首先触发两阶段锁定机制（`quantity_reserved` 递增，`quantity_available` 扣减）。结账完毕时提交事务，并在倒计时超时没有付款时自动回滚锁仓（`InventoryReleased` 广播分发）。
3. **Optimistic Locking (并发版本锁)**: 多人同时修改同一个商品或订单采用 `version` 并发更新锁，避免被覆盖：
   ```sql
   UPDATE products SET title = :title, version = version + 1 
   WHERE id = :id AND version = :current_version;
   ```

---

*“真正卓越的架构，是当流量暴增或业务复杂度倍增时，仅需将 services/ 文件夹下的某一个子模块剥离独立做微服务物理集群部署，而无需为网关和库表推翻重来。Deepay V2 已完美实现了此项承载！”*
