import { ApiKey, WebhookSubscription, WebhookLog, INITIAL_API_KEYS, INITIAL_WEBHOOKS, INITIAL_WEBHOOK_LOGS } from '../database/webhooks';

export class WebhookService {
  static getData() {
    const apiKeys = JSON.parse(localStorage.getItem('shopify_local_apikeys') || '[]') as ApiKey[];
    const webhooks = JSON.parse(localStorage.getItem('shopify_local_webhooks') || '[]') as WebhookSubscription[];
    const logs = JSON.parse(localStorage.getItem('shopify_local_webhook_logs') || '[]') as WebhookLog[];

    return {
      apiKeys: apiKeys.length ? apiKeys : INITIAL_API_KEYS,
      webhooks: webhooks.length ? webhooks : INITIAL_WEBHOOKS,
      logs: logs.length ? logs : INITIAL_WEBHOOK_LOGS
    };
  }

  static saveApiKeys(keys: ApiKey[]): void {
    localStorage.setItem('shopify_local_apikeys', JSON.stringify(keys));
  }

  static saveWebhooks(webhooks: WebhookSubscription[]): void {
    localStorage.setItem('shopify_local_webhooks', JSON.stringify(webhooks));
  }

  static saveLogs(logs: WebhookLog[]): void {
    localStorage.setItem('shopify_local_webhook_logs', JSON.stringify(logs));
  }

  static dispatchMockWebhook(webhookId: string): WebhookLog {
    const data = this.getData();
    const sub = data.webhooks.find(w => w.id === webhookId);
    
    const newLog: WebhookLog = {
      id: "log_" + Date.now(),
      webhookId,
      topic: sub ? sub.topic : "test/trigger",
      url: sub ? sub.url : "https://example.com/webhook",
      statusCode: 200,
      responseBody: '{"status":"simulated","timestamp":"' + new Date().toISOString() + '"}',
      createdAt: new Date().toISOString()
    };

    const updatedLogs = [newLog, ...data.logs];
    this.saveLogs(updatedLogs);
    return newLog;
  }
}
