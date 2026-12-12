package com.omartopia.abuomar.v25;
import android.app.Activity;
import android.hardware.biometrics.BiometricPrompt;
import android.os.Build;
import android.os.CancellationSignal;
import android.webkit.WebView;
public class Bio {
    public static void auth(final Activity a, final WebView wv) {
        if (Build.VERSION.SDK_INT < 28) { js(wv, false); return; }
        try {
            BiometricPrompt p = new BiometricPrompt.Builder(a).setTitle("ابو عمر").setSubtitle("افتح بالبصمة")
                .setNegativeButton("استخدم الرقم السري", a.getMainExecutor(), (d, w) -> js(wv, false)).build();
            p.authenticate(new CancellationSignal(), a.getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) { js(wv, true); }
                @Override public void onAuthenticationError(int c, CharSequence m) { js(wv, false); }
            });
        } catch (Throwable t) { js(wv, false); }
    }
    static void js(WebView wv, boolean ok) { wv.post(() -> wv.evaluateJavascript("window.onBio&&window.onBio(" + ok + ")", null)); }
    public static boolean can(Activity a) {
        return Build.VERSION.SDK_INT >= 28 && a.getPackageManager().hasSystemFeature("android.hardware.fingerprint");
    }
}
