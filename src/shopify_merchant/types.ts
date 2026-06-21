export interface Product {
  id: string;
  title: string;
  description?: string;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  costPerItem?: number;
  inventory: number;
  sku?: string;
  type?: string;
  vendor?: string;
  status: 'active' | 'draft' | 'archived';
  images: string[];
  tags?: string[];
  collections?: string[];
  inventoryByLocation?: Record<string, number>;
}

export interface Customer {
  id: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  ordersCount?: number;
  totalSpent?: number;
  tags?: string[];
  status?: string;
  lastOrderDate?: string;
  company?: string;
  segment?: string;
  addresses?: any[];
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId?: string;
  customerName?: string;
  items: Array<{
    productId: string;
    title: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  status: 'unfulfilled' | 'fulfilled' | 'paid' | 'pending' | 'refunded';
  paymentStatus: 'paid' | 'pending' | 'refunded';
  fulfillmentStatus: 'unfulfilled' | 'fulfilled';
  createdAt: string;
}

export interface Discount {
  id: string;
  code: string;
  type: 'percentage' | 'fixed_amount' | 'free_shipping' | 'buy_x_get_y';
  value: number;
  minRequirement?: number;
  status: 'active' | 'expired' | 'scheduled';
  startDate: string;
  endDate?: string;
  usageCount: number;
}

export interface StoreSettings {
  id: string;
  storeName: string;
  contactEmail?: string;
  phone?: string;
  currency: string;
  currencySymbol: string;
  industry?: string;
  address?: string;
  city?: string;
  country?: string;
  postalCode?: string;
}

export interface B2BCompany {
  id: string;
  name: string;
  location?: string;
  paymentTerms?: string;
  discountRate?: number;
}

export interface Segment {
  id: string;
  name: string;
  query: string;
  memberCount: number;
}
