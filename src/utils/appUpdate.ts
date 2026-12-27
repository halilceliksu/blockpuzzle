import { Capacitor, registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export const APP_PACKAGE_ID = 'com.blockboom.puzzle';
export const PLAY_STORE_WEB_URL =
  'https://play.google.com/store/apps/details?id=com.blockboom.puzzle';
export const FALLBACK_VERSION_MANIFEST_URL =
  'https://halilceliksu.github.io/blockpuzzle/version.json';

// Must stay synced with android/app/build.gradle (versionCode & versionName)
export const APP_BUILD_VERSION_CODE = 4;
export const APP_BUILD_VERSION_NAME = '1.3.0';

export interface NativeAppUpdateCheckResult {
  source: 'play' | 'unavailable';
  installedVersionCode: number;
  installedVersionName: string;
  availableVersionCode: number;
  updateAvailable: boolean;
  downloaded: boolean;
  downloading: boolean;
  immediateAllowed?: boolean;
  flexibleAllowed?: boolean;
  error?: string;
}

export interface NativeUpdateStateEvent {
  installStatus: number;
  downloading: boolean;
  downloaded: boolean;
  installed: boolean;
  canceled: boolean;
  failed: boolean;
}

export interface NativeAppUpdatePlugin {
  checkForUpdate(): Promise<NativeAppUpdateCheckResult>;
  startUpdate(): Promise<{ started: boolean; action: string }>;
  openStore(): Promise<{ opened: boolean }>;
  addListener(
    eventName: 'updateStateChanged',
    listenerFunc: (event: NativeUpdateStateEvent) => void,
  ): Promise<PluginListenerHandle>;
  addListener(
    eventName: 'appResumed',
    listenerFunc: () => void,
  ): Promise<PluginListenerHandle>;
}

export const AppUpdateNative = registerPlugin<NativeAppUpdatePlugin>('AppUpdate');

export interface RemoteVersionManifest {
  latestVersionCode?: number;
  latestVersionName?: string;
  storeUrl?: string;
}

export interface AppUpdateStatus {
  updateAvailable: boolean;
  downloading: boolean;
  downloaded: boolean;
  source: 'play' | 'manifest' | 'none';
  installedVersionCode: number;
  installedVersionName: string;
  availableVersionCode: number | null;
  availableVersionName: string | null;
  storeUrl: string;
}

export const INITIAL_APP_UPDATE_STATUS: AppUpdateStatus = {
  updateAvailable: false,
  downloading: false,
  downloaded: false,
  source: 'none',
  installedVersionCode: APP_BUILD_VERSION_CODE,
  installedVersionName: APP_BUILD_VERSION_NAME,
  availableVersionCode: null,
  availableVersionName: null,
  storeUrl: PLAY_STORE_WEB_URL,
};

/**
 * Compares two dot-separated numeric semver strings (e.g. "1.2.0" vs "1.1.9").
 * Returns > 0 if a > b, < 0 if a < b, 0 if equal.
 */
export function compareSemver(a: string, b: string): number {
  const parse = (v: string): number[] =>
    v
      .trim()
      .replace(/^v/i, '')
      .split('.')
      .map((part) => {
        const match = /^\d+/.exec(part);
        return match ? Number(match[0]) : 0;
      });

  const pa = parse(a);
  const pb = parse(b);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i += 1) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va !== vb) return va - vb;
  }
  return 0;
}

/**
 * Strictly determines whether an available version is newer than the currently installed version.
 * Guarantees that once the user installs the latest version (installed >= available),
 * this ALWAYS evaluates to `false` so the Update button is guaranteed hidden.
 */
export function isUpdateNewer(params: {
  installedVersionCode: number;
  installedVersionName?: string;
  availableVersionCode?: number | null;
  availableVersionName?: string | null;
}): boolean {
  const installedCode =
    typeof params.installedVersionCode === 'number' &&
    Number.isFinite(params.installedVersionCode) &&
    params.installedVersionCode > 0
      ? Math.floor(params.installedVersionCode)
      : 0;

  const availableCode =
    typeof params.availableVersionCode === 'number' &&
    Number.isFinite(params.availableVersionCode) &&
    params.availableVersionCode > 0
      ? Math.floor(params.availableVersionCode)
      : 0;

  // Primary Android gold-standard check: integer versionCode comparison
  if (installedCode > 0 && availableCode > 0) {
    return availableCode > installedCode;
  }

  // Secondary fallback only when versionCode is absent
  if (
    typeof params.availableVersionName === 'string' &&
    params.availableVersionName.trim().length > 0 &&
    typeof params.installedVersionName === 'string' &&
    params.installedVersionName.trim().length > 0
  ) {
    return compareSemver(params.availableVersionName, params.installedVersionName) > 0;
  }

  return false;
}

export interface CheckAppUpdateDeps {
  isNativeAndroid?: () => boolean;
  nativePlugin?: Pick<NativeAppUpdatePlugin, 'checkForUpdate' | 'startUpdate' | 'openStore'>;
  fetchFn?: typeof fetch;
  manifestUrl?: string;
  isOnline?: () => boolean;
}

async function fetchRemoteManifest(
  url: string,
  fetchFn: typeof fetch,
): Promise<RemoteVersionManifest | null> {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeout = controller
    ? setTimeout(() => controller.abort(), 4500)
    : null;

  try {
    const bustUrl = `${url}${url.includes('?') ? '&' : '?'}t=${Date.now()}`;
    const response = await fetchFn(bustUrl, {
      cache: 'no-store',
      signal: controller?.signal,
    });
    if (!response.ok) return null;
    const data = (await response.json()) as RemoteVersionManifest;
    if (!data || typeof data !== 'object') return null;
    return data;
  } catch {
    return null;
  } finally {
    if (timeout !== null) clearTimeout(timeout);
  }
}

/**
 * Checks whether a newer version of Block Boom is available.
 * - On Google Play installs: Play Store AppUpdateManager is 100% authoritative.
 *   When up-to-date (`availableVersionCode <= installedVersionCode`), returns `updateAvailable: false`.
 * - On sideloaded / non-Play Android or Web installs: compares real installed version
 *   against the live remote `version.json` manifest with `cache: 'no-store'`.
 * - Never persists stale update flags in storage; offline/errors always return `updateAvailable: false`.
 */
export async function checkAppUpdate(
  deps: CheckAppUpdateDeps = {},
): Promise<AppUpdateStatus> {
  const isNativeAndroid =
    deps.isNativeAndroid ??
    (() => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android');
  const nativePlugin = deps.nativePlugin ?? AppUpdateNative;
  const fetchFn = deps.fetchFn ?? (typeof fetch === 'function' ? fetch.bind(globalThis) : undefined);
  const manifestUrl = deps.manifestUrl ?? FALLBACK_VERSION_MANIFEST_URL;
  const online =
    deps.isOnline
      ? deps.isOnline()
      : typeof navigator !== 'undefined'
        ? navigator.onLine
        : true;

  let installedVersionCode = APP_BUILD_VERSION_CODE;
  let installedVersionName = APP_BUILD_VERSION_NAME;

  // Layer 1: Official Google Play In-App Updates API on Android
  if (isNativeAndroid()) {
    try {
      const nativeRes = await nativePlugin.checkForUpdate();
      if (nativeRes.installedVersionCode > 0) {
        installedVersionCode = nativeRes.installedVersionCode;
      }
      if (nativeRes.installedVersionName) {
        installedVersionName = nativeRes.installedVersionName;
      }

      // Google Play returned an authoritative store status — trust it 100%!
      if (nativeRes.source === 'play') {
        const strictlyNewer = isUpdateNewer({
          installedVersionCode,
          installedVersionName,
          availableVersionCode: nativeRes.availableVersionCode,
        });
        const downloaded =
          Boolean(nativeRes.downloaded) &&
          (nativeRes.availableVersionCode <= 0 || strictlyNewer);
        const downloading =
          Boolean(nativeRes.downloading) &&
          (nativeRes.availableVersionCode <= 0 || strictlyNewer);
        const updateAvailable = downloaded || (Boolean(nativeRes.updateAvailable) && strictlyNewer);

        return {
          updateAvailable,
          downloading: updateAvailable && downloading,
          downloaded,
          source: 'play',
          installedVersionCode,
          installedVersionName,
          availableVersionCode:
            nativeRes.availableVersionCode > 0 ? nativeRes.availableVersionCode : null,
          availableVersionName: null,
          storeUrl: PLAY_STORE_WEB_URL,
        };
      }
    } catch {
      // Fall through cleanly to manifest fallback when Play API is unavailable
    }
  }

  // Layer 2: Fallback remote version manifest (for sideloaded builds / web preview)
  if (!online || !fetchFn) {
    return {
      ...INITIAL_APP_UPDATE_STATUS,
      installedVersionCode,
      installedVersionName,
    };
  }

  const manifest = await fetchRemoteManifest(manifestUrl, fetchFn);
  if (!manifest) {
    return {
      ...INITIAL_APP_UPDATE_STATUS,
      installedVersionCode,
      installedVersionName,
    };
  }

  const availableVersionCode =
    typeof manifest.latestVersionCode === 'number' &&
    Number.isFinite(manifest.latestVersionCode) &&
    manifest.latestVersionCode > 0
      ? Math.floor(manifest.latestVersionCode)
      : null;
  const availableVersionName =
    typeof manifest.latestVersionName === 'string' &&
    manifest.latestVersionName.trim().length > 0
      ? manifest.latestVersionName.trim()
      : null;

  const updateAvailable = isUpdateNewer({
    installedVersionCode,
    installedVersionName,
    availableVersionCode,
    availableVersionName,
  });

  const storeUrl =
    typeof manifest.storeUrl === 'string' && /^https?:\/\//i.test(manifest.storeUrl)
      ? manifest.storeUrl
      : PLAY_STORE_WEB_URL;

  return {
    updateAvailable,
    downloading: false,
    downloaded: false,
    source: updateAvailable ? 'manifest' : 'none',
    installedVersionCode,
    installedVersionName,
    availableVersionCode,
    availableVersionName,
    storeUrl,
  };
}

export async function triggerAppUpdate(
  status: AppUpdateStatus,
  deps: Pick<CheckAppUpdateDeps, 'isNativeAndroid' | 'nativePlugin'> = {},
): Promise<{ started: boolean; action: string }> {
  const isNativeAndroid =
    deps.isNativeAndroid ??
    (() => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android');
  const nativePlugin = deps.nativePlugin ?? AppUpdateNative;

  if (isNativeAndroid()) {
    try {
      if (status.source === 'play') {
        return await nativePlugin.startUpdate();
      }
      await nativePlugin.openStore();
      return { started: true, action: 'store' };
    } catch {
      try {
        await nativePlugin.openStore();
        return { started: true, action: 'store' };
      } catch {
        return { started: false, action: 'error' };
      }
    }
  }

  if (typeof window !== 'undefined') {
    window.open(status.storeUrl || PLAY_STORE_WEB_URL, '_blank', 'noopener,noreferrer');
    return { started: true, action: 'web_store' };
  }

  return { started: false, action: 'unsupported' };
}
