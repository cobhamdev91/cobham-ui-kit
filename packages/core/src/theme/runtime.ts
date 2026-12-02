import {
  DEFAULT_KIT_ID,
  DEFAULT_PERF_LEVEL,
  DEFAULT_STORAGE_KEY,
  DEFAULT_SYNC_CHANNEL,
  DEFAULT_THEME_ID,
  PERF_LEVELS,
  THEME_DATA_ATTRS,
} from '../tokens/constants';
import type {
  PerfLevel,
  ThemeApplyOptions,
  ThemeResolveOptions,
  ThemeState,
} from '../tokens/types';
import {
  findThemePreset,
  getRegisteredKits,
  getThemePresets,
} from './registry';

function isValidPerf(value: unknown): value is PerfLevel {
  return typeof value === 'string' && (PERF_LEVELS as readonly string[]).includes(value);
}

function getSafeStorage(
  explicit?: Pick<Storage, 'getItem' | 'setItem'> | null,
): Pick<Storage, 'getItem' | 'setItem'> | null {
  if (explicit !== undefined) return explicit;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

function readStoredState(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null,
  storageKey: string,
): Partial<ThemeState> | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(storageKey);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as Partial<ThemeState>;
  } catch {
    return null;
  }
}

function writeStoredState(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null,
  storageKey: string,
  state: ThemeState,
): void {
  if (!storage) return;
  try {
    storage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Ignore storage quota or sandbox restrictions gracefully.
  }
}

/**
 * Resolve and validate a `ThemeState` against registered kits/presets and app-level allowlists.
 *
 * @param partial Optional explicit partial state overriding stored values.
 * @param options Allowlists, defaults, and storage configuration.
 * @returns Normalized, valid `ThemeState`.
 */
export function resolveThemeState(
  partial?: Partial<ThemeState>,
  options: ThemeResolveOptions = {},
): ThemeState {
  const storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY;
  const storage = getSafeStorage(options.storage);
  const stored = readStoredState(storage, storageKey);

  const registeredKitIds = getRegisteredKits().map((k) => k.id);
  const allowedKits = options.allowedKits?.length
    ? registeredKitIds.filter((id) => options.allowedKits?.includes(id))
    : registeredKitIds;

  const fallbackKit =
    options.defaultKit && allowedKits.includes(options.defaultKit)
      ? options.defaultKit
      : (allowedKits[0] ?? DEFAULT_KIT_ID);

  const rawKit = partial?.kit ?? stored?.kit ?? fallbackKit;
  const kit = allowedKits.includes(rawKit) ? rawKit : fallbackKit;

  const kitPresetIds = getThemePresets(kit).map((p) => p.id);
  const allowedThemes = options.allowedThemes?.length
    ? kitPresetIds.filter((id) => options.allowedThemes?.includes(id))
    : kitPresetIds;

  const fallbackTheme =
    options.defaultTheme && allowedThemes.includes(options.defaultTheme)
      ? options.defaultTheme
      : (allowedThemes[0] ?? DEFAULT_THEME_ID);

  const rawTheme = partial?.theme ?? stored?.theme ?? fallbackTheme;
  const theme = allowedThemes.includes(rawTheme) ? rawTheme : fallbackTheme;

  const fallbackPerf = options.defaultPerf ?? DEFAULT_PERF_LEVEL;
  const rawPerf = partial?.perf ?? stored?.perf ?? fallbackPerf;
  const perf = isValidPerf(rawPerf) ? rawPerf : fallbackPerf;

  return { kit, theme, perf };
}

const INSTANCE_SENDER_ID = `cb-${Math.random().toString(36).slice(2)}-${Date.now()}`;

interface SyncEnvelope {
  senderId: string;
  state: ThemeState;
}

/**
 * Apply resolved `data-cb-kit`, `data-cb-theme`, `data-cb-perf`, and `colorScheme`
 * to a DOM element (defaulting to `document.documentElement`) without creating any `MutationObserver`.
 *
 * @param next Partial or full theme state to apply.
 * @param options Target DOM element, persistence, and BroadcastChannel options.
 * @returns Applied `ThemeState`.
 */
export function applyThemeState(
  next: Partial<ThemeState>,
  options: ThemeApplyOptions = {},
): ThemeState {
  const resolved = resolveThemeState(next, options);
  const target =
    options.target !== undefined
      ? options.target
      : typeof document !== 'undefined'
        ? document.documentElement
        : null;

  if (target) {
    target.setAttribute(THEME_DATA_ATTRS.kit, resolved.kit);
    target.setAttribute(THEME_DATA_ATTRS.theme, resolved.theme);
    target.setAttribute(THEME_DATA_ATTRS.perf, resolved.perf);

    const preset = findThemePreset(resolved.kit, resolved.theme);
    if (preset) {
      target.style.colorScheme = preset.colorScheme;
    }
  }

  if (options.persist !== false) {
    const storage = getSafeStorage(options.storage);
    writeStoredState(storage, options.storageKey ?? DEFAULT_STORAGE_KEY, resolved);
    options.onPersist?.(resolved);
  }

  if (options.broadcast !== false && typeof BroadcastChannel !== 'undefined') {
    try {
      const ch = new BroadcastChannel(options.channelName ?? DEFAULT_SYNC_CHANNEL);
      const envelope: SyncEnvelope = {
        senderId: options.senderId ?? INSTANCE_SENDER_ID,
        state: resolved,
      };
      ch.postMessage(envelope);
      const timer = setTimeout(() => {
        try {
          ch.close();
        } catch {
          // Ignore close errors if channel already disposed.
        }
      }, 20);
      if (typeof timer === 'object' && timer !== null && 'unref' in timer && typeof timer.unref === 'function') {
        timer.unref();
      }
    } catch {
      // Ignore BroadcastChannel unavailability in restricted origins.
    }
  }

  return resolved;
}

/**
 * Options controlling `BroadcastChannel` listener deduplication.
 */
export interface ThemeSyncSubscribeOptions {
  /** Local emitter identifier ignored when `ignoreSelf` is enabled. */
  senderId?: string;
  /** Ignore broadcasts originating from the matching `senderId` (`true` default). */
  ignoreSelf?: boolean;
}

/**
 * Subscribe to theme state updates emitted via `BroadcastChannel`.
 *
 * @param listener Callback invoked whenever another window or target emits a `ThemeState`.
 * @param channelName Optional BroadcastChannel name override.
 * @param options Deduplication options preventing in-tab self-echo loops.
 * @returns Cleanup unsubscribe function.
 */
export function subscribeThemeSync(
  listener: (state: ThemeState) => void,
  channelName = DEFAULT_SYNC_CHANNEL,
  options: ThemeSyncSubscribeOptions = {},
): () => void {
  if (typeof BroadcastChannel === 'undefined') {
    return () => {};
  }
  const ignoreSelf = options.ignoreSelf ?? true;
  try {
    const channel = new BroadcastChannel(channelName);
    const handler = (event: MessageEvent<unknown>): void => {
      const envelope = event.data as Partial<SyncEnvelope> | null;
      if (ignoreSelf && options.senderId && envelope?.senderId === options.senderId) {
        return;
      }
      const data = envelope?.state ?? (event.data as Partial<ThemeState> | null);
      if (
        data &&
        typeof data.kit === 'string' &&
        typeof data.theme === 'string' &&
        isValidPerf(data.perf)
      ) {
        listener({ kit: data.kit, theme: data.theme, perf: data.perf });
      }
    };
    channel.addEventListener('message', handler);
    if (typeof (channel as unknown as { unref?: () => void }).unref === 'function') {
      (channel as unknown as { unref: () => void }).unref();
    }
    return () => {
      channel.removeEventListener('message', handler);
      channel.close();
    };
  } catch {
    return () => {};
  }
}
