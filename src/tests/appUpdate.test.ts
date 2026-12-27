import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import versionManifest from '../../docs/version.json';
import { HomeScreen } from '../components/HomeScreen';
import { createDefaultProfile } from '../store/storage';
import {
  APP_BUILD_VERSION_CODE,
  checkAppUpdate,
  compareSemver,
  INITIAL_APP_UPDATE_STATUS,
  isUpdateNewer,
  PLAY_STORE_WEB_URL,
  triggerAppUpdate,
  type AppUpdateStatus,
  type NativeAppUpdateCheckResult,
} from '../utils/appUpdate';

function makeNativePlugin(
  checkResult: NativeAppUpdateCheckResult,
  startResult: { started: boolean; action: string } = { started: true, action: 'immediate' },
) {
  return {
    checkForUpdate: vi.fn(async () => checkResult),
    startUpdate: vi.fn(async () => startResult),
    openStore: vi.fn(async () => ({ opened: true })),
  };
}

function makeMockFetch(payload: unknown, ok = true): typeof fetch {
  return vi.fn(async () => ({
    ok,
    json: async () => payload,
  })) as unknown as typeof fetch;
}

describe('App Update Checker & Post-Update Hide Guarantee', () => {
  it('compares semantic versions accurately', () => {
    expect(compareSemver('1.0.0', '1.0.0')).toBe(0);
    expect(compareSemver('1.0.1', '1.0.0')).toBeGreaterThan(0);
    expect(compareSemver('1.2.0', '1.1.9')).toBeGreaterThan(0);
    expect(compareSemver('2.0.0', '1.9.9')).toBeGreaterThan(0);
    expect(compareSemver('1.0.0', '1.0.1')).toBeLessThan(0);
    expect(compareSemver('v1.2', '1.2.0')).toBe(0);
  });

  it('strictly evaluates versionCode superiority so equal or lower versions NEVER flag an update', () => {
    expect(isUpdateNewer({ installedVersionCode: 1, availableVersionCode: 2 })).toBe(true);
    expect(isUpdateNewer({ installedVersionCode: 1, availableVersionCode: 1 })).toBe(false);
    expect(isUpdateNewer({ installedVersionCode: 2, availableVersionCode: 2 })).toBe(false);
    expect(isUpdateNewer({ installedVersionCode: 3, availableVersionCode: 2 })).toBe(false);
    // Primary integer versionCode wins over noisy semver
    expect(
      isUpdateNewer({
        installedVersionCode: 2,
        installedVersionName: '1.0.0',
        availableVersionCode: 2,
        availableVersionName: '9.9.9',
      }),
    ).toBe(false);
    // Falls back to semver only when versionCode is absent
    expect(
      isUpdateNewer({
        installedVersionCode: 1,
        installedVersionName: '1.0.0',
        availableVersionCode: null,
        availableVersionName: '1.1.0',
      }),
    ).toBe(true);
    expect(
      isUpdateNewer({
        installedVersionCode: 1,
        installedVersionName: '1.1.0',
        availableVersionCode: null,
        availableVersionName: '1.1.0',
      }),
    ).toBe(false);
  });

  it('keeps docs/version.json aligned with current build versionCode so fresh installs never show a false update', () => {
    expect(versionManifest.latestVersionCode).toBe(APP_BUILD_VERSION_CODE);
    expect(
      isUpdateNewer({
        installedVersionCode: APP_BUILD_VERSION_CODE,
        availableVersionCode: versionManifest.latestVersionCode,
      }),
    ).toBe(false);
  });

  it('shows update on native Android when Google Play reports a strictly newer versionCode', async () => {
    const plugin = makeNativePlugin({
      source: 'play',
      installedVersionCode: 1,
      installedVersionName: '1.0.0',
      availableVersionCode: 2,
      updateAvailable: true,
      downloaded: false,
      downloading: false,
    });
    const fetchFn = makeMockFetch({ latestVersionCode: 99 });

    const res = await checkAppUpdate({
      isNativeAndroid: () => true,
      nativePlugin: plugin,
      fetchFn,
      isOnline: () => true,
    });

    expect(res.updateAvailable).toBe(true);
    expect(res.source).toBe('play');
    expect(res.installedVersionCode).toBe(1);
    expect(res.availableVersionCode).toBe(2);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('GUARANTEES button stays hidden after update on Google Play (and ignores fallback manifest)', async () => {
    const plugin = makeNativePlugin({
      source: 'play',
      installedVersionCode: 2,
      installedVersionName: '1.1.0',
      availableVersionCode: 2,
      updateAvailable: false,
      downloaded: false,
      downloading: false,
    });
    // Even if remote manifest is ahead (e.g. during Play review), Play Store is authoritative!
    const fetchFn = makeMockFetch({ latestVersionCode: 3 });

    const res = await checkAppUpdate({
      isNativeAndroid: () => true,
      nativePlugin: plugin,
      fetchFn,
      isOnline: () => true,
    });

    expect(res.updateAvailable).toBe(false);
    expect(res.downloaded).toBe(false);
    expect(res.downloading).toBe(false);
    expect(res.source).toBe('play');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('blocks noisy Play flags if availableVersionCode <= installedVersionCode (post-update safety)', async () => {
    const plugin = makeNativePlugin({
      source: 'play',
      installedVersionCode: 2,
      installedVersionName: '1.1.0',
      availableVersionCode: 2,
      updateAvailable: true,
      downloaded: true,
      downloading: true,
    });

    const res = await checkAppUpdate({
      isNativeAndroid: () => true,
      nativePlugin: plugin,
      isOnline: () => true,
    });

    expect(res.updateAvailable).toBe(false);
    expect(res.downloaded).toBe(false);
    expect(res.downloading).toBe(false);
  });

  it('supports flexible downloaded state when strictly newer version is ready to restart', async () => {
    const plugin = makeNativePlugin({
      source: 'play',
      installedVersionCode: 1,
      installedVersionName: '1.0.0',
      availableVersionCode: 2,
      updateAvailable: true,
      downloaded: true,
      downloading: false,
    });

    const res = await checkAppUpdate({
      isNativeAndroid: () => true,
      nativePlugin: plugin,
      isOnline: () => true,
    });

    expect(res.updateAvailable).toBe(true);
    expect(res.downloaded).toBe(true);
    expect(res.downloading).toBe(false);
  });

  it('uses no-store manifest fallback for sideloaded Android builds and hides once updated', async () => {
    // Before update: installed 1, remote 2 -> show button
    const pluginOld = makeNativePlugin({
      source: 'unavailable',
      installedVersionCode: 1,
      installedVersionName: '1.0.0',
      availableVersionCode: 0,
      updateAvailable: false,
      downloaded: false,
      downloading: false,
    });
    const fetchMock = makeMockFetch({
      latestVersionCode: 2,
      latestVersionName: '1.1.0',
      storeUrl: PLAY_STORE_WEB_URL,
    });

    const beforeUpdate = await checkAppUpdate({
      isNativeAndroid: () => true,
      nativePlugin: pluginOld,
      fetchFn: fetchMock,
      isOnline: () => true,
    });

    expect(beforeUpdate.updateAvailable).toBe(true);
    expect(beforeUpdate.source).toBe('manifest');
    expect(beforeUpdate.availableVersionCode).toBe(2);
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('?t='),
      expect.objectContaining({ cache: 'no-store' }),
    );

    // After updating APK to versionCode 2: installed 2, remote 2 -> MUST hide button!
    const pluginUpdated = makeNativePlugin({
      source: 'unavailable',
      installedVersionCode: 2,
      installedVersionName: '1.1.0',
      availableVersionCode: 0,
      updateAvailable: false,
      downloaded: false,
      downloading: false,
    });

    const afterUpdate = await checkAppUpdate({
      isNativeAndroid: () => true,
      nativePlugin: pluginUpdated,
      fetchFn: fetchMock,
      isOnline: () => true,
    });

    expect(afterUpdate.updateAvailable).toBe(false);
    expect(afterUpdate.source).toBe('none');
  });

  it('never shows an update button when offline, failing network, or invalid URL', async () => {
    const offlineRes = await checkAppUpdate({
      isNativeAndroid: () => false,
      fetchFn: makeMockFetch({ latestVersionCode: 99 }),
      isOnline: () => false,
    });
    expect(offlineRes.updateAvailable).toBe(false);

    const errorRes = await checkAppUpdate({
      isNativeAndroid: () => false,
      fetchFn: vi.fn(async () => {
        throw new Error('network error');
      }) as unknown as typeof fetch,
      isOnline: () => true,
    });
    expect(errorRes.updateAvailable).toBe(false);

    const badUrlRes = await checkAppUpdate({
      isNativeAndroid: () => false,
      fetchFn: makeMockFetch({
        latestVersionCode: APP_BUILD_VERSION_CODE + 1,
        storeUrl: 'javascript:alert(1)',
      }),
      isOnline: () => true,
    });
    expect(badUrlRes.updateAvailable).toBe(true);
    expect(badUrlRes.storeUrl).toBe(PLAY_STORE_WEB_URL);
  });

  it('triggers Play In-App Update or Play Store fallback cleanly', async () => {
    const plugin = makeNativePlugin(
      {
        source: 'play',
        installedVersionCode: 1,
        installedVersionName: '1.0.0',
        availableVersionCode: 2,
        updateAvailable: true,
        downloaded: false,
        downloading: false,
      },
      { started: false, action: 'up_to_date' },
    );

    const playTrigger = await triggerAppUpdate(
      { ...INITIAL_APP_UPDATE_STATUS, updateAvailable: true, source: 'play' },
      { isNativeAndroid: () => true, nativePlugin: plugin },
    );
    expect(plugin.startUpdate).toHaveBeenCalledTimes(1);
    expect(playTrigger).toEqual({ started: false, action: 'up_to_date' });

    const manifestTrigger = await triggerAppUpdate(
      { ...INITIAL_APP_UPDATE_STATUS, updateAvailable: true, source: 'manifest' },
      { isNativeAndroid: () => true, nativePlugin: plugin },
    );
    expect(plugin.openStore).toHaveBeenCalledTimes(1);
    expect(manifestTrigger).toEqual({ started: true, action: 'store' });
  });

  it('renders the HomeScreen Update button ONLY when updateAvailable is true and omits it completely once updated', () => {
    const profile = createDefaultProfile();
    profile.settings.language = 'tr';
    const noop = () => {};

    const renderHome = (updateStatus?: AppUpdateStatus) =>
      renderToStaticMarkup(
        React.createElement(HomeScreen, {
          profile,
          onPlay: noop,
          onOpenSettings: noop,
          updateStatus,
          onTriggerUpdate: noop,
        }),
      );

    // 1. Up-to-date (default / post-update): single Play button ONLY; update & extra mode buttons MUST NOT exist!
    const upToDateHtml = renderHome(INITIAL_APP_UPDATE_STATUS);
    expect(upToDateHtml).toContain('aurelia-home-play-btn');
    expect(upToDateHtml).not.toContain('aurelia-home-update-btn');
    expect(upToDateHtml).not.toContain('>Güncelle<');
    expect(upToDateHtml).not.toContain('Klasik');
    expect(upToDateHtml).not.toContain('Diğer Modlar');
    expect(upToDateHtml).not.toContain('Günlük Bulmaca');
    expect(upToDateHtml).not.toContain('Harita');
    expect(upToDateHtml).not.toContain('Hazine');

    // 2. Update available: button MUST appear with "Güncelle"
    const updateAvailableHtml = renderHome({
      ...INITIAL_APP_UPDATE_STATUS,
      updateAvailable: true,
      source: 'play',
      availableVersionCode: 2,
    });
    expect(updateAvailableHtml).toContain('aurelia-home-update-btn');
    expect(updateAvailableHtml).toContain('Güncelle');

    // 3. Downloaded flexible update ready to install: button shows "Yeniden Başlat"
    const downloadedHtml = renderHome({
      ...INITIAL_APP_UPDATE_STATUS,
      updateAvailable: true,
      downloaded: true,
      source: 'play',
      availableVersionCode: 2,
    });
    expect(downloadedHtml).toContain('aurelia-home-update-btn');
    expect(downloadedHtml).toContain('Yeniden Başlat');
    expect(downloadedHtml).toContain('zen-home__update-btn--ready');

    // 4. After update completes (updateAvailable flips back to false): completely gone!
    const afterUpdateHtml = renderHome({
      ...INITIAL_APP_UPDATE_STATUS,
      updateAvailable: false,
      installedVersionCode: 2,
      availableVersionCode: 2,
      source: 'play',
    });
    expect(afterUpdateHtml).not.toContain('aurelia-home-update-btn');
  });
});
