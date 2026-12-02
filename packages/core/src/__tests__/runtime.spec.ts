import { describe, expect, it, vi } from 'vitest';
import {
  applyThemeState,
  resolveThemeState,
  subscribeThemeSync,
} from '../index';

describe('Theme runtime (SSR-safe, scoped embed, cross-tab sync, zero MutationObserver)', () => {
  it('degrades gracefully when storage contains invalid JSON or throws', () => {
    const brokenStorage = {
      getItem: () => '{invalid-json',
      setItem: () => {
        throw new Error('quota exceeded');
      },
    } as unknown as Storage;

    const resolved = resolveThemeState(undefined, {
      storage: brokenStorage,
      defaultKit: 'pixel',
      defaultTheme: 'cyber-light',
      defaultPerf: 'balanced',
    });
    expect(resolved).toEqual({
      kit: 'pixel',
      theme: 'cyber-light',
      perf: 'balanced',
    });

    expect(() =>
      applyThemeState(resolved, { storage: brokenStorage, target: null }),
    ).not.toThrow();
  });

  it('applies attributes to a scoped .cb-scope element without mutating documentElement and creates zero MutationObserver', () => {
    const moSpy = vi.fn();
    const originalMO = globalThis.MutationObserver;
    globalThis.MutationObserver = moSpy as unknown as typeof MutationObserver;

    try {
      const host = document.createElement('div');
      host.className = 'cb-scope';
      const result = applyThemeState(
        { kit: 'pixel', theme: 'gba-cream', perf: 'lite' },
        { target: host, persist: false },
      );

      expect(result).toEqual({ kit: 'pixel', theme: 'gba-cream', perf: 'lite' });
      expect(host.getAttribute('data-cb-kit')).toBe('pixel');
      expect(host.getAttribute('data-cb-theme')).toBe('gba-cream');
      expect(host.getAttribute('data-cb-perf')).toBe('lite');
      expect(host.style.colorScheme).toBe('light');
      expect(document.documentElement.getAttribute('data-cb-theme')).toBeNull();
      expect(moSpy).not.toHaveBeenCalled();
    } finally {
      globalThis.MutationObserver = originalMO;
    }
  });

  it('degrades cleanly in SSR environments where window and document are undefined', () => {
    vi.stubGlobal('window', undefined);
    vi.stubGlobal('document', undefined);

    try {
      const resolved = resolveThemeState(
        { theme: 'cyber-light' },
        { defaultKit: 'pixel', defaultPerf: 'lite' },
      );
      expect(resolved).toEqual({
        kit: 'pixel',
        theme: 'cyber-light',
        perf: 'lite',
      });
      expect(() => applyThemeState(resolved)).not.toThrow();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('syncs theme updates across BroadcastChannel subscribers', async () => {
    const received: Array<{ theme: string }> = [];
    const unsubscribe = subscribeThemeSync((state) => {
      received.push({ theme: state.theme });
    }, 'cobham-test-sync');

    applyThemeState(
      { kit: 'pixel', theme: 'retro-studio', perf: 'balanced' },
      { target: document.createElement('div'), channelName: 'cobham-test-sync', persist: false },
    );

    await new Promise((resolve) => setTimeout(resolve, 35));
    unsubscribe();
    expect(received).toEqual([{ theme: 'retro-studio' }]);
  });

  it('ignores self-originated BroadcastChannel messages matching senderId', async () => {
    const received: Array<{ theme: string }> = [];
    const unsubscribe = subscribeThemeSync(
      (state) => received.push({ theme: state.theme }),
      'cobham-test-self-filter',
      { senderId: 'provider-1' },
    );

    applyThemeState(
      { kit: 'pixel', theme: 'gba-cream', perf: 'lite' },
      { target: null, channelName: 'cobham-test-self-filter', persist: false, senderId: 'provider-1' },
    );
    applyThemeState(
      { kit: 'pixel', theme: 'cyber-light', perf: 'full' },
      { target: null, channelName: 'cobham-test-self-filter', persist: false, senderId: 'provider-2' },
    );

    await new Promise((resolve) => setTimeout(resolve, 35));
    unsubscribe();
    expect(received).toEqual([{ theme: 'cyber-light' }]);
  });
});
