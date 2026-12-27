import { useCallback, useEffect, useRef, useState } from 'react';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import {
  AppUpdateNative,
  checkAppUpdate,
  INITIAL_APP_UPDATE_STATUS,
  triggerAppUpdate,
  type AppUpdateStatus,
} from '../utils/appUpdate';

export interface UseAppUpdateResult {
  updateStatus: AppUpdateStatus;
  triggerUpdate: () => Promise<void>;
  recheckUpdate: () => Promise<void>;
}

/**
 * Manages live update availability for the Home screen.
 * - Checks fresh on mount, foreground resume, focus, and network reconnect.
 * - Never persists stale update flags in localStorage.
 * - Immediately hides the button when Google Play reports up-to-date or installed.
 */
export function useAppUpdate(): UseAppUpdateResult {
  const [updateStatus, setUpdateStatus] = useState<AppUpdateStatus>(
    INITIAL_APP_UPDATE_STATUS,
  );
  const statusRef = useRef<AppUpdateStatus>(updateStatus);
  statusRef.current = updateStatus;
  const reqIdRef = useRef<number>(0);

  const recheckUpdate = useCallback(async () => {
    const reqId = reqIdRef.current + 1;
    reqIdRef.current = reqId;
    const next = await checkAppUpdate();
    if (reqId === reqIdRef.current) {
      setUpdateStatus(next);
    }
  }, []);

  const triggerUpdate = useCallback(async () => {
    const current = statusRef.current;
    if (!current.updateAvailable || current.downloading) {
      return;
    }

    const res = await triggerAppUpdate(current);
    if (res.action === 'up_to_date') {
      // Play Store confirmed we are already updated -> immediately hide the button!
      setUpdateStatus((prev) => ({
        ...prev,
        updateAvailable: false,
        downloading: false,
        downloaded: false,
      }));
      return;
    }
    if (res.action === 'flexible') {
      setUpdateStatus((prev) => ({ ...prev, downloading: true }));
    }
  }, []);

  useEffect(() => {
    void recheckUpdate();

    if (typeof window === 'undefined') {
      return;
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void recheckUpdate();
      }
    };
    const handleFocus = () => {
      void recheckUpdate();
    };
    const handleOnline = () => {
      void recheckUpdate();
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);

    const handles: PluginListenerHandle[] = [];
    let cancelled = false;

    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
      void AppUpdateNative.addListener('updateStateChanged', (ev) => {
        if (ev.installed) {
          // Installed -> hide button immediately!
          setUpdateStatus((prev) => ({
            ...prev,
            updateAvailable: false,
            downloading: false,
            downloaded: false,
          }));
          return;
        }
        if (ev.downloaded) {
          setUpdateStatus((prev) => ({
            ...prev,
            updateAvailable: true,
            downloading: false,
            downloaded: true,
          }));
          return;
        }
        if (ev.downloading) {
          setUpdateStatus((prev) => ({
            ...prev,
            updateAvailable: true,
            downloading: true,
          }));
          return;
        }
        if (ev.canceled || ev.failed) {
          setUpdateStatus((prev) => ({
            ...prev,
            downloading: false,
          }));
          void recheckUpdate();
        }
      }).then((handle) => {
        if (cancelled) void handle.remove();
        else handles.push(handle);
      });

      void AppUpdateNative.addListener('appResumed', () => {
        void recheckUpdate();
      }).then((handle) => {
        if (cancelled) void handle.remove();
        else handles.push(handle);
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
      for (const h of handles) {
        void h.remove();
      }
    };
  }, [recheckUpdate]);

  return {
    updateStatus,
    triggerUpdate,
    recheckUpdate,
  };
}
