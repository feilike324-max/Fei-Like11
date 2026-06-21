type Listener = (data?: any) => void;

class EventBus {
  private listeners: { [key: string]: Listener[] } = {};

  subscribe(event: string, callback: Listener): () => void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
    return () => {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    };
  }

  emit(event: string, data?: any): void {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  }
}

export const eventBus = new EventBus();

export const ProductEvents = {
  CREATED: 'product:created',
  UPDATED: 'product:updated',
  DELETED: 'product:deleted',
  EDIT_DETAILS: 'product:edit-details',
  DELETE_PRODUCT: 'product:delete-product',
};

export const InventoryEvents = {
  LOW_STOCK: 'inventory:low-stock',
  RESTOCKED: 'inventory:restocked',
};

export const CustomerEvents = {
  CREATED: 'customer:created',
  UPDATED: 'customer:updated',
  DELETED: 'customer:deleted',
  EDIT_DETAILS: 'customer:edit-details',
};

export const NotificationEvents = {
  CREATED: 'notification:created',
};
