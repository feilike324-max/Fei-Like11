import { pgTable, varchar, timestamp, integer, boolean, decimal, text, index, unique, uuid } from 'drizzle-orm/pg-core';

// Helper for standard audit and multi-tenant compliance columns
const tenantAuditColumns = {
  id: uuid('id').primaryKey().defaultRandom(),
  tenantId: varchar('tenant_id', { length: 255 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  version: integer('version').default(1).notNull(),
};

// 1. Tenant & Store
export const tenants = pgTable('tenants', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  plan: varchar('plan', { length: 50 }).notNull().default('basic'), // basic, professional, premium, enterprise
  status: varchar('status', { length: 50 }).notNull().default('active'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const stores = pgTable('stores', {
  ...tenantAuditColumns,
  name: varchar('name', { length: 255 }).notNull(),
  primaryDomain: varchar('primary_domain', { length: 255 }).notNull().unique(),
  customDomain: varchar('custom_domain', { length: 255 }),
  currency: varchar('currency', { length: 10 }).notNull().default('EUR'),
  language: varchar('language', { length: 10 }).notNull().default('it'),
}, (table) => [
  index('idx_stores_tenant').on(table.tenantId),
  index('idx_stores_domain').on(table.primaryDomain),
]);

// 2. Staff & Identity Access
export const staff = pgTable('staff', {
  ...tenantAuditColumns,
  email: varchar('email', { length: 255 }).notNull(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull().default('staff'), // owner, admin, manager, staff
  status: varchar('status', { length: 50 }).notNull().default('active'),
}, (table) => [
  index('idx_staff_tenant').on(table.tenantId),
  unique('uniq_staff_email_tenant').on(table.tenantId, table.email),
]);

// 3. Products & Catalog
export const products = pgTable('products', {
  ...tenantAuditColumns,
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  status: varchar('status', { length: 50 }).notNull().default('draft'), // active, draft, archived
  vendor: varchar('vendor', { length: 255 }),
  productType: varchar('product_type', { length: 100 }),
  seoTitle: varchar('seo_title', { length: 255 }),
  seoDescription: text('seo_description'),
}, (table) => [
  index('idx_products_tenant_status').on(table.tenantId, table.status),
]);

export const productVariants = pgTable('product_variants', {
  ...tenantAuditColumns,
  productId: uuid('product_id').references(() => products.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(), // e.g., "Silver / 128GB"
  sku: varchar('sku', { length: 100 }).notNull(),
  price: decimal('price', { precision: 12, scale: 2 }).notNull(),
  compareAtPrice: decimal('compare_at_price', { precision: 12, scale: 2 }),
  costPrice: decimal('cost_price', { precision: 12, scale: 2 }),
  barcode: varchar('barcode', { length: 100 }),
  weight: decimal('weight', { precision: 8, scale: 2 }),
}, (table) => [
  index('idx_variants_tenant_sku').on(table.tenantId, table.sku),
  index('idx_variants_product').on(table.productId),
]);

// 4. Warehouses & Multi-location Inventory
export const warehouses = pgTable('warehouses', {
  ...tenantAuditColumns,
  name: varchar('name', { length: 255 }).notNull(),
  code: varchar('code', { length: 50 }).notNull(),
  addressLines: varchar('address_lines', { length: 255 }).notNull(),
  city: varchar('city', { length: 100 }).notNull(),
  country: varchar('country', { length: 100 }).notNull(),
  isDefault: boolean('is_default').default(false).notNull(),
}, (table) => [
  index('idx_warehouses_tenant').on(table.tenantId),
]);

export const inventories = pgTable('inventories', {
  ...tenantAuditColumns,
  variantId: uuid('variant_id').references(() => productVariants.id).notNull(),
  warehouseId: uuid('warehouse_id').references(() => warehouses.id).notNull(),
  quantityOnHand: integer('quantity_on_hand').default(0).notNull(),
  quantityReserved: integer('quantity_reserved').default(0).notNull(),
  quantityAvailable: integer('quantity_available').default(0).notNull(),
}, (table) => [
  index('idx_inventory_tenant_variant').on(table.tenantId, table.variantId),
  unique('uniq_variant_warehouse').on(table.variantId, table.warehouseId),
]);

// 5. Domestic & Foreign Customers
export const customers = pgTable('customers', {
  ...tenantAuditColumns,
  firstName: varchar('first_name', { length: 100 }),
  lastName: varchar('last_name', { length: 100 }),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  company: varchar('company', { length: 255 }),
  notes: text('notes'),
  tags: text('tags'), // Comma-separated or serialized JSON array
}, (table) => [
  index('idx_customers_tenant_email').on(table.tenantId, table.email),
]);

// 6. Orders & Life Cycle State Machine
export const orders = pgTable('orders', {
  ...tenantAuditColumns,
  orderNumber: varchar('order_number', { length: 100 }).notNull(),
  customerId: uuid('customer_id').references(() => customers.id),
  subtotal: decimal('subtotal', { precision: 12, scale: 2 }).notNull(),
  discountAmount: decimal('discount_amount', { precision: 12, scale: 2 }).default('0.00').notNull(),
  taxAmount: decimal('tax_amount', { precision: 12, scale: 2 }).default('0.00').notNull(),
  total: decimal('total', { precision: 12, scale: 2 }).notNull(),
  status: varchar('status', { length: 50 }).notNull().default('Pending'), // State Machine: Draft, Pending, Paid, Processing, Packed, Shipped, Delivered, Completed, Cancelled, Refunded
  fulfillmentStatus: varchar('fulfillment_status', { length: 50 }).notNull().default('unfulfilled'), // unfulfilled, fulfilled, partial
  paymentStatus: varchar('payment_status', { length: 50 }).notNull().default('unpaid'), // unpaid, paid, partially_refunded, refunded
  shippingAddressLines: varchar('shipping_address_lines', { length: 255 }),
  shippingCity: varchar('shipping_city', { length: 100 }),
  shippingCountry: varchar('shipping_country', { length: 100 }),
  shippingZipCode: varchar('shipping_zip_code', { length: 20 }),
}, (table) => [
  index('idx_orders_tenant_num').on(table.tenantId, table.orderNumber),
  index('idx_orders_tenant_status').on(table.tenantId, table.status),
]);

export const orderItems = pgTable('order_items', {
  ...tenantAuditColumns,
  orderId: uuid('order_id').references(() => orders.id).notNull(),
  variantId: uuid('variant_id').references(() => productVariants.id).notNull(),
  quantity: integer('quantity').notNull(),
  unitPrice: decimal('unit_price', { precision: 12, scale: 2 }).notNull(),
  totalPrice: decimal('total_price', { precision: 12, scale: 2 }).notNull(),
}, (table) => [
  index('idx_order_items_tenant_order').on(table.tenantId, table.orderId),
]);

// 7. Payment Protocols
export const payments = pgTable('payments', {
  ...tenantAuditColumns,
  orderId: uuid('order_id').references(() => orders.id).notNull(),
  gateway: varchar('gateway', { length: 50 }).notNull(), // Stripe, PayPal, Adyen, Alipay, WeChat
  transactionId: varchar('transaction_id', { length: 255 }).notNull(),
  amount: decimal('amount', { precision: 12, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 10 }).notNull().default('EUR'),
  status: varchar('status', { length: 50 }).notNull().default('succeeded'), // succeeded, pending, failed, refunded
}, (table) => [
  index('idx_payments_tenant_order').on(table.tenantId, table.orderId),
  unique('uniq_payments_trans_tenant').on(table.tenantId, table.transactionId),
]);

// 8. CMS, Dynamic Pages & Themes
export const themes = pgTable('themes', {
  ...tenantAuditColumns,
  name: varchar('name', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull().default('unpublished'), // main, unpublished
  settings: text('settings'), // JSON string representing global layouts and style variables
}, (table) => [
  index('idx_themes_tenant_role').on(table.tenantId, table.role),
]);

export const pages = pgTable('pages', {
  ...tenantAuditColumns,
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull(),
  content: text('content'),
  published: boolean('published').default(false).notNull(),
}, (table) => [
  index('idx_pages_tenant_slug').on(table.tenantId, table.slug),
]);
