/**
 * Cross-Tab Event Synchronizer
 * Enables instantaneous state synchronization across multiple tabs on the same origin
 * (e.g., checking in/out on Attendance tab updates the Employee Dashboard tab immediately).
 */

class CrossTabSync {
  constructor() {
    this.channel = null;
    this.listeners = new Map();

    if (typeof window !== 'undefined') {
      try {
        if ('BroadcastChannel' in window) {
          this.channel = new BroadcastChannel('freelance_tab_sync');
          this.channel.onmessage = (event) => {
            if (event.data?.type) {
              this.notify(event.data.type, event.data.payload);
            }
          };
        } else {
          // Fallback to window.addEventListener('storage')
          window.addEventListener('storage', (event) => {
            if (event.key === 'freelance_tab_sync_event' && event.newValue) {
              try {
                const data = JSON.parse(event.newValue);
                if (data?.type) {
                  this.notify(data.type, data.payload);
                }
              } catch (e) {
                // ignore
              }
            }
          });
        }
      } catch (err) {
        console.warn('CrossTabSync initialization failed:', err);
      }
    }
  }

  emit(type, payload = {}) {
    if (typeof window === 'undefined') return;

    // Trigger local listeners in current tab
    this.notify(type, payload);

    // Broadcast to other tabs
    try {
      if (this.channel) {
        this.channel.postMessage({ type, payload, timestamp: Date.now() });
      }
      // Also write to localStorage for multi-browser-window/storage fallback
      localStorage.setItem(
        'freelance_tab_sync_event',
        JSON.stringify({ type, payload, timestamp: Date.now() })
      );
    } catch (e) {
      // ignore
    }
  }

  subscribe(type, callback) {
    if (!this.listeners.has(type)) {
      this.listeners.set(type, new Set());
    }
    this.listeners.get(type).add(callback);

    // Return unsubscribe function
    return () => {
      this.listeners.get(type)?.delete(callback);
    };
  }

  notify(type, payload) {
    const callbacks = this.listeners.get(type);
    if (callbacks) {
      callbacks.forEach((cb) => {
        try {
          cb(payload);
        } catch (e) {
          console.error(`Error in sync callback for ${type}:`, e);
        }
      });
    }
  }
}

export const tabSync = new CrossTabSync();
export const SYNC_EVENTS = {
  ATTENDANCE_UPDATED: 'ATTENDANCE_UPDATED',
  SESSION_UPDATED: 'SESSION_UPDATED'
};
