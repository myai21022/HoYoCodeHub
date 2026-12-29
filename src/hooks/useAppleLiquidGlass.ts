import { useEffect, useMemo, useState } from 'react';
import type { AppleDeviceInfo } from '../types';
import {
  detectAppleDevice,
  getLiquidGlassQueryOverride,
  prefersReducedTransparency,
  resolveAutoLiquidGlass,
} from '../utils/device';
import { ensureLiquidGlassStyles } from '../utils/liquidGlassStyles';

const GLINT_SELECTOR =
  '[data-lg-surface], .bento-card, .code-card--active, .quest-card--active, .home-api-card, .home-feature-card, .header-nav';

export interface AppleLiquidGlassState extends AppleDeviceInfo {
  liquidGlassActive: boolean;
}

export function useAppleLiquidGlass(): AppleLiquidGlassState {
  const device = useMemo(() => detectAppleDevice(), []);
  const queryOverride = useMemo(() => getLiquidGlassQueryOverride(), []);
  const [reducedTransparency, setReducedTransparency] = useState<boolean>(() =>
    prefersReducedTransparency()
  );

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mql = window.matchMedia('(prefers-reduced-transparency: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setReducedTransparency(event.matches);
    };
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    }
    if (typeof mql.addListener === 'function') {
      mql.addListener(onChange);
      return () => mql.removeListener(onChange);
    }
    return undefined;
  }, []);

  const active = resolveAutoLiquidGlass({
    isApple: device.isApple,
    reducedTransparency,
    queryOverride,
  });

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.appleDevice = device.isApple ? 'true' : 'false';
    root.dataset.applePlatform = device.platform;
    root.dataset.liquidGlass = active ? 'on' : 'off';
    if (active) {
      void ensureLiquidGlassStyles().catch(() => undefined);
    }
  }, [active, device.isApple, device.platform]);

  useEffect(() => {
    if (!active || typeof window === 'undefined' || typeof document === 'undefined') {
      return undefined;
    }
    const canHover = Boolean(
      window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
    );
    const reducedMotion = Boolean(
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    );
    if (!canHover || reducedMotion) {
      return undefined;
    }

    let rafId: number | null = null;
    let pendingTarget: HTMLElement | null = null;
    let pendingX = 0;
    let pendingY = 0;

    const flush = () => {
      rafId = null;
      if (!pendingTarget) return;
      const rect = pendingTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = Math.min(100, Math.max(0, ((pendingX - rect.left) / rect.width) * 100));
      const y = Math.min(100, Math.max(0, ((pendingY - rect.top) / rect.height) * 100));
      pendingTarget.style.setProperty('--lg-x', `${x.toFixed(1)}%`);
      pendingTarget.style.setProperty('--lg-y', `${y.toFixed(1)}%`);
    };

    const onPointerMove = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const surface = target.closest<HTMLElement>(GLINT_SELECTOR);
      if (!surface) return;
      pendingTarget = surface;
      pendingX = event.clientX;
      pendingY = event.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    document.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onPointerMove);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
  }, [active]);

  return useMemo(
    () => ({
      isApple: device.isApple,
      platform: device.platform,
      liquidGlassActive: active,
    }),
    [active, device.isApple, device.platform]
  );
}
