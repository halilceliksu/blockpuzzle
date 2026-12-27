package com.blockboom.puzzle;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.IntentSender;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import androidx.core.content.pm.PackageInfoCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.appupdate.AppUpdateOptions;
import com.google.android.play.core.install.InstallStateUpdatedListener;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.InstallStatus;
import com.google.android.play.core.install.model.UpdateAvailability;

/**
 * Native Google Play In-App Updates bridge for Block Boom.
 *
 * - Reads the real installed APK versionCode/versionName from Android PackageManager.
 * - Queries Google Play AppUpdateManager for live store availability.
 * - Strictly verifies `availableVersionCode > installedVersionCode` so an already-updated
 *   install NEVER displays an update button.
 * - Supports seamless Google Play Immediate / Flexible updates + Play Store deep-link fallback.
 */
@CapacitorPlugin(name = "AppUpdate")
public class AppUpdatePlugin extends Plugin {

    private static final int UPDATE_REQUEST_CODE = 7401;
    private AppUpdateManager appUpdateManager;
    private InstallStateUpdatedListener installStateListener;

    @Override
    public void load() {
        super.load();
        appUpdateManager = AppUpdateManagerFactory.create(getContext());
        installStateListener = state -> {
            int status = state.installStatus();
            JSObject payload = new JSObject();
            payload.put("installStatus", status);
            payload.put("downloading",
                status == InstallStatus.PENDING
                    || status == InstallStatus.DOWNLOADING
                    || status == InstallStatus.INSTALLING);
            payload.put("downloaded", status == InstallStatus.DOWNLOADED);
            payload.put("installed", status == InstallStatus.INSTALLED);
            payload.put("canceled", status == InstallStatus.CANCELED);
            payload.put("failed", status == InstallStatus.FAILED);
            notifyListeners("updateStateChanged", payload);
        };
        appUpdateManager.registerListener(installStateListener);
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        notifyListeners("appResumed", new JSObject());
    }

    @Override
    protected void handleOnDestroy() {
        if (appUpdateManager != null && installStateListener != null) {
            appUpdateManager.unregisterListener(installStateListener);
        }
        super.handleOnDestroy();
    }

    private long getInstalledVersionCode() {
        try {
            PackageManager pm = getContext().getPackageManager();
            PackageInfo info = pm.getPackageInfo(getContext().getPackageName(), 0);
            return PackageInfoCompat.getLongVersionCode(info);
        } catch (Exception e) {
            return 0L;
        }
    }

    private String getInstalledVersionName() {
        try {
            PackageManager pm = getContext().getPackageManager();
            PackageInfo info = pm.getPackageInfo(getContext().getPackageName(), 0);
            return info.versionName != null ? info.versionName : "1.0.0";
        } catch (Exception e) {
            return "1.0.0";
        }
    }

    @PluginMethod
    public void checkForUpdate(PluginCall call) {
        final long installedCode = getInstalledVersionCode();
        final String installedName = getInstalledVersionName();

        if (appUpdateManager == null) {
            JSObject fallback = new JSObject();
            fallback.put("source", "unavailable");
            fallback.put("installedVersionCode", installedCode);
            fallback.put("installedVersionName", installedName);
            fallback.put("availableVersionCode", 0);
            fallback.put("updateAvailable", false);
            fallback.put("downloaded", false);
            fallback.put("downloading", false);
            call.resolve(fallback);
            return;
        }

        appUpdateManager
            .getAppUpdateInfo()
            .addOnSuccessListener(info -> {
                int availability = info.updateAvailability();
                int installStatus = info.installStatus();
                int availableCode = info.availableVersionCode();

                boolean downloaded =
                    installStatus == InstallStatus.DOWNLOADED
                        && (availableCode <= 0 || availableCode > installedCode);
                boolean downloading =
                    (installStatus == InstallStatus.PENDING
                        || installStatus == InstallStatus.DOWNLOADING
                        || installStatus == InstallStatus.INSTALLING)
                        && (availableCode <= 0 || availableCode > installedCode);
                boolean strictlyNewer =
                    availability == UpdateAvailability.UPDATE_AVAILABLE
                        && availableCode > installedCode;
                boolean inProgress =
                    availability == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS
                        && availableCode > installedCode;

                boolean updateAvailable = strictlyNewer || downloaded || inProgress;

                JSObject result = new JSObject();
                result.put("source", "play");
                result.put("installedVersionCode", installedCode);
                result.put("installedVersionName", installedName);
                result.put("availableVersionCode", availableCode);
                result.put("updateAvailable", updateAvailable);
                result.put("downloaded", downloaded);
                result.put("downloading", downloading);
                result.put("immediateAllowed", info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE));
                result.put("flexibleAllowed", info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE));
                call.resolve(result);
            })
            .addOnFailureListener(err -> {
                // Expected on sideloaded / debug APKs not installed via Google Play Store.
                // Return real installed version so JS can cleanly check fallback manifest.
                JSObject fallback = new JSObject();
                fallback.put("source", "unavailable");
                fallback.put("installedVersionCode", installedCode);
                fallback.put("installedVersionName", installedName);
                fallback.put("availableVersionCode", 0);
                fallback.put("updateAvailable", false);
                fallback.put("downloaded", false);
                fallback.put("downloading", false);
                fallback.put("error", err != null ? err.getMessage() : "play_unavailable");
                call.resolve(fallback);
            });
    }

    @PluginMethod
    public void startUpdate(PluginCall call) {
        final Activity activity = getActivity();
        final long installedCode = getInstalledVersionCode();

        if (activity == null || appUpdateManager == null) {
            openPlayStoreListing();
            JSObject res = new JSObject();
            res.put("started", true);
            res.put("action", "store");
            call.resolve(res);
            return;
        }

        appUpdateManager
            .getAppUpdateInfo()
            .addOnSuccessListener(info -> {
                int availability = info.updateAvailability();
                int installStatus = info.installStatus();
                int availableCode = info.availableVersionCode();

                // 1. Flexible download already finished -> install & restart immediately
                if (installStatus == InstallStatus.DOWNLOADED
                    && (availableCode <= 0 || availableCode > installedCode)) {
                    appUpdateManager.completeUpdate();
                    JSObject res = new JSObject();
                    res.put("started", true);
                    res.put("action", "complete");
                    call.resolve(res);
                    return;
                }

                // 2. Live Play Store update strictly newer than installed APK
                boolean hasValidUpdate =
                    (availability == UpdateAvailability.UPDATE_AVAILABLE
                        || availability == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS)
                        && availableCode > installedCode;

                if (!hasValidUpdate) {
                    // Already up to date -> tell JS immediately to hide the Update button!
                    JSObject res = new JSObject();
                    res.put("started", false);
                    res.put("action", "up_to_date");
                    call.resolve(res);
                    return;
                }

                int preferredType = -1;
                if (info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
                    preferredType = AppUpdateType.IMMEDIATE;
                } else if (info.isUpdateTypeAllowed(AppUpdateType.FLEXIBLE)) {
                    preferredType = AppUpdateType.FLEXIBLE;
                }

                if (preferredType != -1) {
                    try {
                        appUpdateManager.startUpdateFlowForResult(
                            info,
                            activity,
                            AppUpdateOptions.newBuilder(preferredType).build(),
                            UPDATE_REQUEST_CODE
                        );
                        JSObject res = new JSObject();
                        res.put("started", true);
                        res.put("action", preferredType == AppUpdateType.IMMEDIATE ? "immediate" : "flexible");
                        call.resolve(res);
                        return;
                    } catch (IntentSender.SendIntentException ignored) {
                        // Fall through cleanly to Play Store deep-link
                    }
                }

                openPlayStoreListing();
                JSObject res = new JSObject();
                res.put("started", true);
                res.put("action", "store");
                call.resolve(res);
            })
            .addOnFailureListener(err -> {
                openPlayStoreListing();
                JSObject res = new JSObject();
                res.put("started", true);
                res.put("action", "store");
                call.resolve(res);
            });
    }

    @PluginMethod
    public void openStore(PluginCall call) {
        openPlayStoreListing();
        JSObject res = new JSObject();
        res.put("opened", true);
        call.resolve(res);
    }

    private void openPlayStoreListing() {
        final Activity activity = getActivity();
        if (activity == null) return;
        final String packageName = getContext().getPackageName();

        activity.runOnUiThread(() -> {
            try {
                Intent marketIntent = new Intent(
                    Intent.ACTION_VIEW,
                    Uri.parse("market://details?id=" + packageName)
                );
                marketIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(marketIntent);
            } catch (ActivityNotFoundException e) {
                Intent webIntent = new Intent(
                    Intent.ACTION_VIEW,
                    Uri.parse("https://play.google.com/store/apps/details?id=" + packageName)
                );
                webIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(webIntent);
            }
        });
    }
}
