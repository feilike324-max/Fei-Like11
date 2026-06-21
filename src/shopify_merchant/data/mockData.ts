import { Product, Customer, Order, Discount, StoreSettings } from '../types';

export const MOCK_PRODUCT_SVGS: Record<string, string> = {
  wallet: `<svg class="w-full h-full text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>`,
  watch: `<svg class="w-full h-full text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="7" stroke-width="1"></circle><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 9v3l2 2M9 3h6M9 21h6"></path></svg>`,
  audio: `<svg class="w-full h-full text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"></path></svg>`,
  bag: `<svg class="w-full h-full text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>`
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    title: '极简北欧风智能腕表 V2',
    description: '采用医用级不锈钢外壳以及全贴合防眩光 OLED 视网膜屏幕，支持全天候重度运动及健康体征采集监测。支持多租户与多地理位置仓储极速调度配送。',
    price: 189.99,
    costPrice: 90.00,
    inventory: 145,
    sku: 'WATCH-BRN-V2',
    type: '智能穿戴',
    vendor: 'Nordic Deepay Lab',
    status: 'active',
    images: ['watch'],
    tags: ['北欧风', '新款', '科技']
  },
  {
    id: '2',
    title: '立体环绕无线蓝牙降噪耳机',
    description: '内置自研数字降噪芯片与超宽频复合振膜，可阻断 98.4% 各种环境低频杂音。支持智能跨设备秒连。',
    price: 249.50,
    costPrice: 110.00,
    inventory: 89,
    sku: 'AUDIO-HP-ANC',
    type: '影音数码',
    vendor: 'Prestige Acoustics',
    status: 'active',
    images: ['audio'],
    tags: ['降噪', '发烧友', '无线']
  },
  {
    id: '3',
    title: '复古真皮差旅托特包',
    description: '精选头层植物鞣制牛皮，由意大利佛罗伦萨高级皮具工坊手工缝好。自带防盗隔热主仓。',
    price: 349.00,
    costPrice: 155.00,
    inventory: 45,
    sku: 'BAG-LEATH-BRN',
    type: '时尚皮具',
    vendor: 'Firenze Crafts',
    status: 'active',
    images: ['bag'],
    tags: ['手工', '真皮', '差旅']
  }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: '1',
    name: 'Elia Moretti',
    email: 'elia.moretti@gmail.com',
    phone: '+39 345 678 9012',
    ordersCount: 4,
    totalSpent: 928.40,
    tags: ['VIP', '意区客户', '多次购买'],
    status: 'VIP',
    lastOrderDate: '2026-06-20',
    company: 'Moretti Design S.r.l.'
  },
  {
    id: '2',
    name: 'Guillaume Dupont',
    email: 'g.dupont@orange.fr',
    phone: '+33 612 345 678',
    ordersCount: 1,
    totalSpent: 249.50,
    tags: ['法区', '数码爱好者'],
    status: 'Standard',
    lastOrderDate: '2026-06-18',
    company: 'Dupont Technologies'
  },
  {
    id: '3',
    name: '李伟',
    email: 'li.wei@tencent.com',
    phone: '+86 139-1111-2222',
    ordersCount: 12,
    totalSpent: 5200.00,
    tags: ['高净值', 'B2B大客', '免税特惠'],
    status: 'VIP',
    lastOrderDate: '2026-06-15',
    company: '腾讯数码系统有限公司'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-101',
    orderNumber: '#DEEP-ORD-2026-001',
    customerId: '1',
    customerName: 'Elia Moretti',
    items: [
      { productId: '1', title: '极简北欧风智能腕表 V2', quantity: 1, price: 189.99 }
    ],
    total: 189.99,
    status: 'paid',
    paymentStatus: 'paid',
    fulfillmentStatus: 'fulfilled',
    createdAt: '2026-06-20 14:35'
  },
  {
    id: 'ORD-102',
    orderNumber: '#DEEP-ORD-2026-002',
    customerId: '2',
    customerName: 'Guillaume Dupont',
    items: [
      { productId: '2', title: '立体环绕无线蓝牙降噪耳机', quantity: 1, price: 249.50 }
    ],
    total: 249.50,
    status: 'pending',
    paymentStatus: 'pending',
    fulfillmentStatus: 'unfulfilled',
    createdAt: '2026-06-18 09:12'
  }
];

export const INITIAL_DISCOUNTS: Discount[] = [
  {
    id: 'DSC-1',
    code: 'DEEPAY_SUMMER_20',
    type: 'percentage',
    value: 20,
    minRequirement: 100,
    status: 'active',
    startDate: '2026-06-01',
    usageCount: 145
  },
  {
    id: 'DSC-2',
    code: 'VIP_COUPON_100',
    type: 'fixed_amount',
    value: 100,
    minRequirement: 500,
    status: 'active',
    startDate: '2026-06-10',
    usageCount: 12
  }
];

export const INITIAL_SETTINGS: StoreSettings[] = [
  {
    id: 'SET-1',
    storeName: 'Prestige Italy Luxury Direct',
    contactEmail: 'contact@prestige-italy.io',
    phone: '+39 02 8765 4321',
    currency: 'EUR',
    currencySymbol: '€',
    industry: 'High Fashion & Gadgets',
    address: 'Via Montenapoleone, 8',
    city: 'Milano',
    country: 'Italy',
    postalCode: '20121'
  }
];
