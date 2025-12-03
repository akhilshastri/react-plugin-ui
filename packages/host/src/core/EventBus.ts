type EventHandler<T = any> = (data: T) => void | Promise<void>;

interface EventMap {
  [key: string]: EventHandler[];
}

/**
 * Event Bus for inter-plugin communication
 * Enables loose coupling between plugins through pub/sub pattern
 */
export class EventBus {
  private events: EventMap = {};
  private maxListeners = 100;

  /**
   * Subscribe to an event
   * @param event - Event name
   * @param handler - Handler function
   */
  on<T = any>(event: string, handler: EventHandler<T>): void {
    if (!this.events[event]) {
      this.events[event] = [];
    }

    if (this.events[event].length >= this.maxListeners) {
      console.warn(
        `EventBus: Max listeners (${this.maxListeners}) reached for event "${event}"`
      );
    }

    this.events[event].push(handler as EventHandler);
  }

  /**
   * Subscribe to an event (fires only once)
   * @param event - Event name
   * @param handler - Handler function
   */
  once<T = any>(event: string, handler: EventHandler<T>): void {
    const onceHandler: EventHandler<T> = (data) => {
      handler(data);
      this.off(event, onceHandler);
    };

    this.on(event, onceHandler);
  }

  /**
   * Unsubscribe from an event
   * @param event - Event name
   * @param handler - Handler function to remove
   */
  off<T = any>(event: string, handler: EventHandler<T>): void {
    if (!this.events[event]) return;

    this.events[event] = this.events[event].filter((h) => h !== handler);

    if (this.events[event].length === 0) {
      delete this.events[event];
    }
  }

  /**
   * Emit an event to all subscribers
   * @param event - Event name
   * @param data - Event data
   */
  emit<T = any>(event: string, data?: T): void {
    if (!this.events[event]) return;

    // Create a copy to avoid issues if handlers modify the array
    const handlers = [...this.events[event]];

    handlers.forEach((handler) => {
      try {
        handler(data);
      } catch (error) {
        console.error(`EventBus: Error in handler for event "${event}":`, error);
      }
    });
  }

  /**
   * Emit an event asynchronously
   * @param event - Event name
   * @param data - Event data
   */
  async emitAsync<T = any>(event: string, data?: T): Promise<void> {
    if (!this.events[event]) return;

    const handlers = [...this.events[event]];

    await Promise.all(
      handlers.map(async (handler) => {
        try {
          await handler(data);
        } catch (error) {
          console.error(`EventBus: Error in async handler for event "${event}":`, error);
        }
      })
    );
  }

  /**
   * Remove all listeners for an event or all events
   * @param event - Optional event name. If not provided, clears all events
   */
  clear(event?: string): void {
    if (event) {
      delete this.events[event];
    } else {
      this.events = {};
    }
  }

  /**
   * Get all registered events
   */
  getEvents(): string[] {
    return Object.keys(this.events);
  }

  /**
   * Get listener count for an event
   * @param event - Event name
   */
  listenerCount(event: string): number {
    return this.events[event]?.length || 0;
  }

  /**
   * Set max listeners per event
   * @param max - Maximum number of listeners
   */
  setMaxListeners(max: number): void {
    this.maxListeners = max;
  }
}

// Export singleton instance
export const eventBus = new EventBus();
