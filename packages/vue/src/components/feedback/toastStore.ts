import { readonly, ref } from 'vue';

/**
 * Visual severity tone for transient {@link ToastEntry} notifications.
 */
export type ToastTone = 'info' | 'success' | 'warn' | 'danger';

/**
 * Payload defining a single toast message in {@link ToastContainer}.
 */
export interface ToastEntry {
  /** Stable unique identifier. */
  id: string;
  /** Primary toast headline (optional). */
  title?: string;
  /** Descriptive notification body. */
  message: string;
  /** Semantic severity tone (`info` by default). */
  tone?: ToastTone;
  /** Auto-dismiss timeout in milliseconds (`4500` by default; `0` disables auto-dismiss). */
  durationMs?: number;
  /** Prevent eviction when queue is capped. */
  persistent?: boolean;
  /** Optional inline action button label. */
  actionLabel?: string;
  /** Callback invoked when the action button is clicked. */
  onAction?: () => void;
}

/**
 * Input accepted by `useToast().push()`.
 */
export type CreateToastInput = Omit<ToastEntry, 'id'> & { id?: string };

const toastQueue = ref<ToastEntry[]>([]);
const timers = new Map<string, ReturnType<typeof setTimeout>>();
let sequence = 1;

function clearTimer(id: string): void {
  const handle = timers.get(id);
  if (handle !== undefined) {
    clearTimeout(handle);
    timers.delete(id);
  }
}

function dismissToast(id: string): void {
  clearTimer(id);
  toastQueue.value = toastQueue.value.filter((entry) => entry.id !== id);
}

function clearAllToasts(): void {
  for (const id of timers.keys()) {
    clearTimer(id);
  }
  toastQueue.value = [];
}

/**
 * Access the global reactive toast notification store.
 * Automatically enforces bounded visible queue caps and clean timer disposal.
 *
 * @param options Queue capacity configuration (`maxVisible` defaults to `5`).
 * @returns Reactive toast list and queue mutators (`push`, `dismiss`, `clear`).
 */
export function useToast(options: { maxVisible?: number } = {}) {
  const maxVisible = Math.max(1, options.maxVisible ?? 5);

  const push = (input: CreateToastInput): string => {
    const id = input.id ?? `cb-toast-${sequence++}`;
    const durationMs = input.durationMs ?? 4500;
    const entry: ToastEntry = {
      ...input,
      id,
      tone: input.tone ?? 'info',
      durationMs,
    };

    const existing = toastQueue.value.filter((item) => item.id !== id);
    let next = [...existing, entry];
    while (next.length > maxVisible) {
      const evictIndex = next.findIndex((item) => !item.persistent && item.id !== id);
      if (evictIndex === -1) break;
      const evicted = next[evictIndex];
      if (evicted) clearTimer(evicted.id);
      next = next.filter((_, idx) => idx !== evictIndex);
    }

    toastQueue.value = next;

    clearTimer(id);
    if (durationMs > 0) {
      const timer = setTimeout(() => {
        dismissToast(id);
      }, durationMs);
      timers.set(id, timer);
    }

    return id;
  };

  return {
    toasts: readonly(toastQueue),
    push,
    dismiss: dismissToast,
    clear: clearAllToasts,
  };
}

