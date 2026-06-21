export interface CheckoutConfig {
  id: string;
  storeId: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  fontFamily?: string;
  requirePhone: boolean;
  requireLastName: boolean;
  allowGuestCheckout: boolean;
  showDiscountBox: boolean;
  updatedAt?: string;
}

export interface FunnelMetric {
  stage: string;
  count: number;
  percentage: number;
}

export const INITIAL_CHECKOUT_CONFIG: CheckoutConfig = {
  id: "checkout_config_default",
  storeId: "store_default",
  requirePhone: false,
  requireLastName: true,
  allowGuestCheckout: true,
  showDiscountBox: true,
  primaryColor: "#000000",
  accentColor: "#3b82f6",
  fontFamily: "Space Grotesk",
  updatedAt: new Date().toISOString()
};

export const INITIAL_FUNNEL_METRICS: FunnelMetric[] = [
  { stage: "Sessions", count: 1200, percentage: 100 },
  { stage: "Add to Cart", count: 480, percentage: 40 },
  { stage: "Reached Checkout", count: 240, percentage: 20 },
  { stage: "Purchased", count: 96, percentage: 8 }
];
