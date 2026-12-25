import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  detectAppleDevice,
  getLiquidGlassQueryOverride,
  resolveAutoLiquidGlass,
  type DeviceEnv,
} from '../src/utils/device';

const INDEX_HTML_PATH = resolve(import.meta.dirname, '..', 'index.html');

function extractBootstrapScript(): string {
  const html = readFileSync(INDEX_HTML_PATH, 'utf8');
  const match = html.match(/<head>[\s\S]*?<script>([\s\S]*?)<\/script>[\s\S]*?<\/head>/i);
  if (!match) {
    throw new Error('Could not find inline bootstrap <script> inside <head> of index.html');
  }
  return match[1];
}

interface MockBootstrapOptions {
  env: DeviceEnv;
  search?: string;
  reducedTransparency?: boolean;
  prefersDark?: boolean;
  storedPrefs?: string | null;
  throwOnStorage?: boolean;
}

function runBootstrapScript(options: MockBootstrapOptions): Record<string, string> {
  const dataset: Record<string, string> = { theme: 'light', game: 'all' };
  const mockNavigator = {
    userAgent: options.env.userAgent ?? '',
    platform: options.env.platform ?? '',
    maxTouchPoints: options.env.maxTouchPoints ?? 0,
    ...(options.env.userAgentDataPlatform !== undefined
      ? { userAgentData: { platform: options.env.userAgentDataPlatform } }
      : {}),
  };

  const mockStorage = {
    getItem(key: string): string | null {
      if (options.throwOnStorage) {
        throw new Error('SecurityError: storage blocked');
      }
      return key === 'hoyocodehub:prefs:v1' ? (options.storedPrefs ?? null) : null;
    },
  };

  const matchMedia = (query: string) => ({
    matches:
      (query.includes('prefers-reduced-transparency: reduce') &&
        Boolean(options.reducedTransparency)) ||
      (query.includes('prefers-color-scheme: dark') && Boolean(options.prefersDark)),
  });

  const mockWindow = {
    localStorage: mockStorage,
    matchMedia,
    location: { search: options.search ?? '' },
  };

  const sandbox = {
    window: mockWindow,
    document: { documentElement: { dataset } },
    navigator: mockNavigator,
    URLSearchParams,
    JSON,
    String,
    Boolean,
    isFinite,
  };

  vm.runInNewContext(extractBootstrapScript(), sandbox, { filename: 'index.html#bootstrap' });
  return dataset;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('detectAppleDevice', () => {
  it('detects Apple platforms accurately', () => {
    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
        platform: 'iPhone',
        maxTouchPoints: 5,
      })
    ).toEqual({ isApple: true, platform: 'ios' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/123.0.6312.52 Mobile/15E148 Safari/604.1',
        platform: 'iPhone',
        maxTouchPoints: 5,
      })
    ).toEqual({ isApple: true, platform: 'ios' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (iPod touch; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6.6 Mobile/15E148 Safari/604.1',
        platform: 'iPod',
        maxTouchPoints: 5,
      })
    ).toEqual({ isApple: true, platform: 'ios' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 5,
      })
    ).toEqual({ isApple: true, platform: 'ipados' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (iPad; CPU OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
        platform: 'iPad',
        maxTouchPoints: 5,
      })
    ).toEqual({ isApple: true, platform: 'ipados' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 0,
      })
    ).toEqual({ isApple: true, platform: 'macos' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        platform: 'MacIntel',
        maxTouchPoints: 0,
        userAgentDataPlatform: 'macOS',
      })
    ).toEqual({ isApple: true, platform: 'macos' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 visionOS/2.0 Safari/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 5,
      })
    ).toEqual({ isApple: true, platform: 'visionos' });

    expect(
      detectAppleDevice({
        userAgent: '',
        platform: 'MacIntel',
        maxTouchPoints: 5,
        userAgentDataPlatform: 'iOS',
      })
    ).toEqual({ isApple: true, platform: 'ipados' });

    expect(
      detectAppleDevice({
        userAgent: '',
        platform: 'iPhone',
        maxTouchPoints: 5,
        userAgentDataPlatform: 'iOS',
      })
    ).toEqual({ isApple: true, platform: 'ios' });
  });

  it('rejects non-Apple platforms and spoofed edge cases', () => {
    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        platform: 'Win32',
        maxTouchPoints: 0,
        userAgentDataPlatform: 'Windows',
      })
    ).toEqual({ isApple: false, platform: 'other' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (Windows Phone 10.0; Android 6.0.1; Microsoft; Lumia 950) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/52.0.2743.116 Mobile Safari/537.36 Edge/15.15254 like iPhone OS 7_0_3',
        platform: 'Win32',
        maxTouchPoints: 5,
      })
    ).toEqual({ isApple: false, platform: 'other' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
        platform: 'Linux armv8l',
        maxTouchPoints: 5,
        userAgentDataPlatform: 'Android',
      })
    ).toEqual({ isApple: false, platform: 'other' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
        platform: 'Linux x86_64',
        maxTouchPoints: 0,
      })
    ).toEqual({ isApple: false, platform: 'other' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        platform: 'Linux x86_64',
        maxTouchPoints: 10,
        userAgentDataPlatform: 'Chrome OS',
      })
    ).toEqual({ isApple: false, platform: 'other' });

    expect(
      detectAppleDevice({
        userAgent:
          'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        platform: 'MacIntel',
        maxTouchPoints: 5,
        userAgentDataPlatform: 'macOS',
      })
    ).toEqual({ isApple: false, platform: 'other' });

    expect(detectAppleDevice({})).toEqual({ isApple: false, platform: 'other' });

    vi.stubGlobal('navigator', undefined);
    expect(detectAppleDevice()).toEqual({ isApple: false, platform: 'other' });
  });
});

describe('getLiquidGlassQueryOverride', () => {
  it('parses truthy, falsy, and missing glass query values', () => {
    expect(getLiquidGlassQueryOverride('?glass=on')).toBe('on');
    expect(getLiquidGlassQueryOverride('?glass=1')).toBe('on');
    expect(getLiquidGlassQueryOverride('?glass=true')).toBe('on');
    expect(getLiquidGlassQueryOverride('?foo=bar&glass=%20TRUE%20')).toBe('on');
    expect(getLiquidGlassQueryOverride('?glass=off')).toBe('off');
    expect(getLiquidGlassQueryOverride('?glass=0')).toBe('off');
    expect(getLiquidGlassQueryOverride('?glass=false')).toBe('off');
    expect(getLiquidGlassQueryOverride('?glass=Off')).toBe('off');
    expect(getLiquidGlassQueryOverride('?foo=bar')).toBeNull();
    expect(getLiquidGlassQueryOverride('?glass=maybe')).toBeNull();
    expect(getLiquidGlassQueryOverride('')).toBeNull();
  });
});

describe('resolveAutoLiquidGlass', () => {
  it('respects device detection, reduced transparency, and query overrides', () => {
    expect(resolveAutoLiquidGlass({ isApple: true, reducedTransparency: false })).toBe(true);
    expect(resolveAutoLiquidGlass({ isApple: true, reducedTransparency: true })).toBe(false);
    expect(resolveAutoLiquidGlass({ isApple: false, reducedTransparency: false })).toBe(false);
    expect(resolveAutoLiquidGlass({ isApple: false, reducedTransparency: true })).toBe(false);
    expect(
      resolveAutoLiquidGlass({ isApple: false, reducedTransparency: true, queryOverride: 'on' })
    ).toBe(true);
    expect(
      resolveAutoLiquidGlass({ isApple: true, reducedTransparency: false, queryOverride: 'off' })
    ).toBe(false);
  });
});

describe('index.html inline bootstrap script', () => {
  const cases: Array<{
    name: string;
    env: DeviceEnv;
    search?: string;
    reducedTransparency?: boolean;
  }> = [
    {
      name: 'iPhone',
      env: {
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
        platform: 'iPhone',
        maxTouchPoints: 5,
      },
    },
    {
      name: 'iPadOS desktop-UA',
      env: {
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 5,
      },
    },
    {
      name: 'macOS',
      env: {
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 0,
      },
    },
    {
      name: 'Windows',
      env: {
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        platform: 'Win32',
        maxTouchPoints: 0,
        userAgentDataPlatform: 'Windows',
      },
    },
    {
      name: 'macOS with reduced transparency',
      env: {
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 0,
      },
      reducedTransparency: true,
    },
    {
      name: 'Linux with ?glass=on',
      env: {
        userAgent:
          'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0',
        platform: 'Linux x86_64',
        maxTouchPoints: 0,
      },
      search: '?glass=on',
    },
    {
      name: 'macOS with ?glass=off',
      env: {
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        platform: 'MacIntel',
        maxTouchPoints: 0,
        userAgentDataPlatform: 'macOS',
      },
      search: '?glass=off',
    },
  ];

  for (const tc of cases) {
    it(`matches detectAppleDevice + resolveAutoLiquidGlass for ${tc.name}`, () => {
      const expectedDevice = detectAppleDevice(tc.env);
      const expectedActive = resolveAutoLiquidGlass({
        isApple: expectedDevice.isApple,
        reducedTransparency: Boolean(tc.reducedTransparency),
        queryOverride: getLiquidGlassQueryOverride(tc.search ?? ''),
      });

      const dataset = runBootstrapScript({
        env: tc.env,
        search: tc.search,
        reducedTransparency: tc.reducedTransparency,
      });

      expect(dataset.appleDevice).toBe(expectedDevice.isApple ? 'true' : 'false');
      expect(dataset.applePlatform).toBe(expectedDevice.platform);
      expect(dataset.liquidGlass).toBe(expectedActive ? 'on' : 'off');
    });
  }

  it('sets pre-paint theme and survives blocked localStorage', () => {
    const macEnv: DeviceEnv = {
      userAgent:
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15',
      platform: 'MacIntel',
      maxTouchPoints: 0,
    };

    expect(
      runBootstrapScript({
        env: macEnv,
        storedPrefs: JSON.stringify({ theme: 'dark', locale: 'en', localeMode: 'manual' }),
        prefersDark: false,
      }).theme
    ).toBe('dark');

    expect(
      runBootstrapScript({
        env: macEnv,
        storedPrefs: null,
        prefersDark: true,
      }).theme
    ).toBe('dark');

    expect(
      runBootstrapScript({
        env: macEnv,
        storedPrefs: JSON.stringify({ theme: 'light' }),
        prefersDark: true,
      }).theme
    ).toBe('light');

    const blocked = runBootstrapScript({
      env: macEnv,
      throwOnStorage: true,
      prefersDark: true,
    });
    expect(blocked.theme).toBe('light');
    expect(blocked.appleDevice).toBe('true');
    expect(blocked.applePlatform).toBe('macos');
    expect(blocked.liquidGlass).toBe('on');
  });
});
