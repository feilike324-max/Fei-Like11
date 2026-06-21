/**
 * Deepay Enterprise Event Bus & Command Dispatcher Protocols
 * Strictly complies with Shopify Enterprise scale Event-Driven Design (EDD).
 */

export interface EventEnvelope<T = any> {
  id: string;          // UUID for unique event deduplication
  eventType: string;   // e.g., "OrderCreated", "InventoryReserved"
  tenantId: string;    // Multi-tenant trace isolation
  traceId: string;     // Correlation ID for distributed tracing (Pinpoint, Jaeger)
  timestamp: string;   // ISO-8601 string
  payload: T;
}

export enum CoreEventTypes {
  ORDER_CREATED = 'OrderCreated',
  ORDER_PAID = 'OrderPaid',
  ORDER_CANCELLED = 'OrderCancelled',
  INVENTORY_RESERVED = 'InventoryReserved',
  INVENTORY_RELEASED = 'InventoryReleased',
  PAYMENT_SUCCEEDED = 'PaymentSucceeded',
  PAYMENT_FAILED = 'PaymentFailed',
  CUSTOMER_CREATED = 'CustomerCreated',
  PRODUCT_CREATED = 'ProductCreated'
}

export type EventCallback<T> = (event: EventEnvelope<T>) => void | Promise<void>;

export class EventBus {
  private static instance: EventBus;
  private listeners: Map<string, Array<EventCallback<any>>>;

  private constructor() {
    this.listeners = new Map();
  }

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  /**
   * Subscribe a domain event handler to a clean Event Topic
   */
  public subscribe<T = any>(eventType: string, callback: EventCallback<T>): void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)!.push(callback);
  }

  /**
   * Publish a safe EventEnvelope asynchronously to avoid thread blocks.
   * Mirrors RabbitMQ/Kafka queue dispatching under load.
   */
  public async publish<T = any>(
    eventType: string, 
    tenantId: string, 
    payload: T, 
    traceId?: string
  ): Promise<void> {
    const envelope: EventEnvelope<T> = {
      id: `evt_${Math.random().toString(36).substr(2, 9)}`,
      eventType,
      tenantId,
      traceId: traceId || `trc_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      payload
    };

    const handlers = this.listeners.get(eventType) || [];
    
    // Asynchronous Fire-and-Forget parallel processor simulating RabbitMQ/Kafka brokers
    for (const handler of handlers) {
      Promise.resolve()
        .then(() => handler(envelope))
        .catch((err) => {
          console.error(
            `[EventBus Failed Topic ${eventType}] Tenant ID: ${tenantId}, Trace ID: ${envelope.traceId}. Error:`, 
            err
          );
        });
    }
  }

  /**
   * Reset local registry (used for test isolation suites)
   */
  public resetRegistry(): void {
    this.listeners.clear();
  }
}

export const globalEventBus = EventBus.getInstance();
