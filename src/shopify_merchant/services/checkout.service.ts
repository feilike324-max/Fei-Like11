import { CheckoutConfig, FunnelMetric, INITIAL_CHECKOUT_CONFIG, INITIAL_FUNNEL_METRICS } from '../database/checkout';

export class CheckoutService {
  static getCheckoutConfig(): CheckoutConfig {
    const saved = localStorage.getItem('shopify_local_checkout_config');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return INITIAL_CHECKOUT_CONFIG;
  }

  static getFunnelMetrics(): FunnelMetric[] {
    const saved = localStorage.getItem('shopify_local_funnel_metrics');
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    return INITIAL_FUNNEL_METRICS;
  }

  static saveCheckoutConfig(config: CheckoutConfig): void {
    localStorage.setItem('shopify_local_checkout_config', JSON.stringify(config));
  }
}
