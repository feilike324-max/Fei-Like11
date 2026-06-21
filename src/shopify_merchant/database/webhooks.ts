export interface ApiKey {
  id: string;
  name: string;
  prefix: string;
  status: 'active' | 'suspended';
  createdAt: string;
}

export interface WebhookSubscription {
  id: string;
  url: string;
  topic: string;
  status: 'active' | 'paused';
  createdAt: string;
}

export interface WebhookLog {
  id: string;
  webhookId: string;
  topic: string;
  url: string;
  statusCode: number;
  responseBody: string;
  createdAt: string;
}

export const INITIAL_API_KEYS: ApiKey[] = [
  { id: "key_1", name: "Default Live Key", prefix: "pk_live_f89c", status: "active", createdAt: new Date().toISOString() },
  { id: "key_2", name: "Stripe Sync Key", prefix: "pk_test_a0d3", status: "active", createdAt: new Date().toISOString() }
];

export const INITIAL_WEBHOOKS: WebhookSubscription[] = [
  { id: "wh_1", url: "https://api.merchant.com/orders/create", topic: "orders/create", status: "active", createdAt: new Date().toISOString() },
  { id: "wh_2", url: "https://api.merchant.com/products/update", topic: "products/update", status: "paused", createdAt: new Date().toISOString() }
];

export const INITIAL_WEBHOOK_LOGS: WebhookLog[] = [
  {
    id: "log_1",
    webhookId: "wh_1",
    topic: "orders/create",
    url: "https://api.merchant.com/orders/create",
    statusCode: 200,
    responseBody: '{"success": true}',
    createdAt: new Date().toISOString()
  }
];
