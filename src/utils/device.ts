import type { AppleDeviceInfo, ApplePlatform } from '../types';

export interface DeviceEnv {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  userAgentDataPlatform?: string;
}

type NavigatorWithUAData = Navigator & {
  userAgentData?: {
    platform?: string;
  };
};

const NON_APPLE_UA_RE = /Android|Windows|CrOS|Linux/i;

function readNavigatorEnv(): DeviceEnv | null {
  if (typeof globalThis.navigator === 'undefined') return null;
  const nav = globalThis.navigator as NavigatorWithUAData;
  return {
    userAgent: nav.userAgent,
    platform: nav.platform,
    maxTouchPoints: nav.maxTouchPoints,
    userAgentDataPlatform: nav.userAgentData?.platform,
  };
}

export function detectAppleDevice(env?: DeviceEnv): AppleDeviceInfo {
  const source = env ?? readNavigatorEnv();
  if (!source) {
    return { isApple: false, platform: 'other' };
  }

  const ua = source.userAgent ?? '';
  const plat = source.platform ?? '';
  const touchPoints =
    typeof source.maxTouchPoints === 'number' && Number.isFinite(source.maxTouchPoints)
      ? source.maxTouchPoints
      : 0;
  const uaDataPlat = (source.userAgentDataPlatform ?? '').trim().toLowerCase();
  const isNonAppleUa = NON_APPLE_UA_RE.test(ua);

  let platform: ApplePlatform = 'other';

  if (/visionOS|AppleVision/i.test(ua)) {
    platform = 'visionos';
  } else if (/iPad/i.test(ua) || /iPad/i.test(plat)) {
    platform = 'ipados';
  } else if (
    (/iPhone|iPod/i.test(ua) || /iPhone|iPod/i.test(plat)) &&
    !/Windows Phone/i.test(ua)
  ) {
    platform = 'ios';
  } else if (uaDataPlat === 'ios' && !isNonAppleUa) {
    platform = touchPoints > 1 && /mac/i.test(plat) ? 'ipados' : 'ios';
  } else if (
    (/^Mac/i.test(plat) || /Macintosh|Mac OS X/i.test(ua)) &&
    !isNonAppleUa &&
    touchPoints > 1
  ) {
    platform = 'ipados';
  } else if (
    ((uaDataPlat === 'macos' || /^Mac/i.test(plat)) && !isNonAppleUa) ||
    (/Macintosh|Mac OS X/i.test(ua) && !isNonAppleUa && !/like Mac OS X/i.test(ua))
  ) {
    platform = 'macos';
  }

  return {
    isApple: platform !== 'other',
    platform,
  };
}

export function getLiquidGlassQueryOverride(search?: string): 'on' | 'off' | null {
  try {
    const rawSearch =
      search ?? (typeof window !== 'undefined' ? window.location.search : '');
    if (!rawSearch) return null;
    const value = new URLSearchParams(rawSearch).get('glass')?.trim().toLowerCase();
    if (value === 'on' || value === '1' || value === 'true') return 'on';
    if (value === 'off' || value === '0' || value === 'false') return 'off';
    return null;
  } catch {
    return null;
  }
}

export function prefersReducedTransparency(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-transparency: reduce)').matches)
  );
}

export function resolveAutoLiquidGlass(opts: {
  isApple: boolean;
  reducedTransparency: boolean;
  queryOverride?: 'on' | 'off' | null;
}): boolean {
  if (opts.queryOverride === 'on') return true;
  if (opts.queryOverride === 'off') return false;
  return opts.isApple && !opts.reducedTransparency;
}
