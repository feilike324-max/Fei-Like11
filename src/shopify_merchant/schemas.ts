export const productSchemaMeta = {
  title: "Product Schema",
  version: 1,
  fields: {
    title: { type: "string", required: true, label: "Title" },
    price: { type: "number", required: true, label: "Price" },
    inventory: { type: "number", required: true, label: "Inventory" },
    sku: { type: "string", required: false, label: "SKU" },
    type: { type: "string", required: false, label: "Category" },
    vendor: { type: "string", required: false, label: "Vendor" },
    status: { type: "string", required: true, label: "Status" },
  },
  columns: [
    { key: 'title', label: '商品/服务名称', type: 'string' },
    { key: 'price', label: '售价', type: 'currency' },
    { key: 'inventory', label: '可用库存', type: 'number' },
    { key: 'sku', label: 'SKU条码', type: 'string' },
    { key: 'type', label: '业务大类', type: 'string' },
    { key: 'vendor', label: '生产品牌', type: 'string' },
    { key: 'status', label: '状态', type: 'status' }
  ]
};

export const customerSchemaMeta = {
  title: "Customer Schema",
  version: 1,
  fields: {
    name: { type: "string", required: true, label: "Name" },
    email: { type: "string", required: true, label: "Email" },
    phone: { type: "string", required: false, label: "Phone" },
    status: { type: "string", required: false, label: "Tier" },
  },
  columns: [
    { key: 'name', label: '客户姓名', type: 'string' },
    { key: 'email', label: '电子邮箱', type: 'string' },
    { key: 'phone', label: '联络电话', type: 'string' },
    { key: 'ordersCount', label: '总计订单', type: 'number' },
    { key: 'totalSpent', label: '历史消费总额', type: 'currency' },
    { key: 'status', label: '会员等级', type: 'status' }
  ]
};
