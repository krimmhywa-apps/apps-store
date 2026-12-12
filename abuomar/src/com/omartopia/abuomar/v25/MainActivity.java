package com.omartopia.abuomar.v25;
import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.os.*;
import android.os.Vibrator;
import android.speech.RecognizerIntent;
import android.speech.tts.TextToSpeech;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import android.hardware.*;
import java.io.*;
import org.json.JSONObject;
import java.util.*;
public class MainActivity extends Activity {
    WebView wv; TextToSpeech tts; boolean ttsReady = false;
    static final int REQ_VOICE = 11, REQ_PERM = 12, REQ_SAVE = 13, REQ_OPEN = 14, REQ_ADHAN = 15, REQ_SND = 16;
    String pendingBackup = ""; String pendingSnd = ""; SensorManager sm; boolean compassOn = false; long lastHead = 0;
    SensorEventListener sl = new SensorEventListener() {
        public void onAccuracyChanged(Sensor s, int a) {}
        public void onSensorChanged(SensorEvent e) {
            long n = System.currentTimeMillis(); if (n - lastHead < 100) return; lastHead = n;
            float[] R = new float[9], O = new float[3];
            SensorManager.getRotationMatrixFromVector(R, e.values);
            SensorManager.getOrientation(R, O);
            final int deg = (int) ((Math.toDegrees(O[0]) + 360) % 360);
            wv.post(() -> wv.evaluateJavascript("window.onHeading&&window.onHeading(" + deg + ")", null));
        }
    };
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(0xFF0B120F);
        getWindow().setNavigationBarColor(0xFF0B120F);
        wv = new WebView(this);
        wv.setBackgroundColor(0); wv.setVisibility(android.view.View.INVISIBLE); wv.setLayerType(android.view.View.LAYER_TYPE_HARDWARE, null);
        setContentView(wv);
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(true); s.setGeolocationEnabled(true);
        wv.addJavascriptInterface(new Bridge(), "Android");
        wv.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v, String u) { v.postDelayed(() -> v.setVisibility(android.view.View.VISIBLE), 250); }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String u = r.getUrl().toString();
                if (u.startsWith("file:")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (Exception e) {}
                return true;
            }
        });
        wv.setWebChromeClient(new WebChromeClient() {
            @Override public void onGeolocationPermissionsShowPrompt(String o, GeolocationPermissions.Callback cb) {
                cb.invoke(o, checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == 0, false);
            }
        });
        wv.loadUrl("file:///android_asset/index.html");
        ArrayList<String> need = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != 0) need.add("android.permission.POST_NOTIFICATIONS");
        if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != 0) need.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        if (!need.isEmpty()) requestPermissions(need.toArray(new String[0]), REQ_PERM);

    }
    @Override public void onRequestPermissionsResult(int rc, String[] p, int[] g) {
        wv.evaluateJavascript("window.onPerm&&window.onPerm()", null);
    }
    @Override protected void onActivityResult(int rc, int res, Intent d) {
        if (rc == REQ_SAVE && res == RESULT_OK && d != null && d.getData() != null) {
            try (OutputStream os = getContentResolver().openOutputStream(d.getData())) { os.write(pendingBackup.getBytes("UTF-8")); wv.evaluateJavascript("window.onBackupSaved&&window.onBackupSaved(true)", null); }
            catch (Exception e) { wv.evaluateJavascript("window.onBackupSaved&&window.onBackupSaved(false)", null); }
        }
        if (rc == REQ_ADHAN && res == RESULT_OK && d != null && d.getData() != null) {
            String nm = "adhan";
            try (android.database.Cursor cu = getContentResolver().query(d.getData(), null, null, null, null)) { if (cu != null && cu.moveToFirst()) { int ix = cu.getColumnIndex(android.provider.OpenableColumns.DISPLAY_NAME); if (ix >= 0) nm = cu.getString(ix); } } catch (Exception e) {}
            try (InputStream is = getContentResolver().openInputStream(d.getData()); FileOutputStream fo = new FileOutputStream(new File(getFilesDir(), "adhan.dat"))) {
                byte[] b = new byte[16384]; int n; long tot = 0; while ((n = is.read(b)) > 0) { fo.write(b, 0, n); tot += n; }
                wv.evaluateJavascript("window.onAdhanPicked&&window.onAdhanPicked(" + JSONObject.quote(nm) + "," + tot + ")", null);
            } catch (Exception e) { wv.evaluateJavascript("window.onAdhanPicked&&window.onAdhanPicked('',0)", null); }
        }
        if (rc == REQ_OPEN && res == RESULT_OK && d != null && d.getData() != null) {
            try (InputStream is = getContentResolver().openInputStream(d.getData()); ByteArrayOutputStream bo = new ByteArrayOutputStream()) {
                byte[] b = new byte[8192]; int n; while ((n = is.read(b)) > 0) bo.write(b, 0, n);
                wv.evaluateJavascript("window.onRestore&&window.onRestore(" + JSONObject.quote(bo.toString("UTF-8")) + ")", null);
            } catch (Exception e) { wv.evaluateJavascript("window.onRestore&&window.onRestore('')", null); }
        }
        if (rc == REQ_VOICE && res == RESULT_OK && d != null) {
            ArrayList<String> r = d.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (r != null && !r.isEmpty()) {
                String t = r.get(0).replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ");
                wv.evaluateJavascript("window.onVoice&&window.onVoice('" + t + "')", null);
            }
        }
    }
    @Override protected void onPause() { super.onPause(); wv.evaluateJavascript("window.onPauseLock&&window.onPauseLock()", null); if (compassOn && sm != null) sm.unregisterListener(sl); }
    @Override protected void onResume() { super.onResume(); wv.evaluateJavascript("window.onResumeLock&&window.onResumeLock()", null); if (compassOn && sm != null) { Sensor s = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR); if (s != null) sm.registerListener(sl, s, SensorManager.SENSOR_DELAY_UI); } }
    @Override public void onBackPressed() {
        wv.evaluateJavascript("(window.onBack&&window.onBack())?'1':'0'", v -> { if (!"\"1\"".equals(v)) finish(); });
    }
    class Bridge {
        @JavascriptInterface public void setAlarms(String json) { Sched.apply(MainActivity.this, json); }
        @JavascriptInterface public void clip(String name) { try { ReminderVoice.playClip(MainActivity.this, name, null, null); } catch (Throwable t) {} }
        @JavascriptInterface public void openUrl(String u) {
            try { Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(u)); i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); startActivity(i); } catch (Exception e) {}
        }
        @JavascriptInterface public void voice() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                    i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "ar-EG");
                    i.putExtra(RecognizerIntent.EXTRA_PROMPT, "اتكلم...");
                    startActivityForResult(i, REQ_VOICE);
                } catch (Exception e) { Toast.makeText(MainActivity.this, "الكتابة بالصوت مش متاحة على موبايلك", Toast.LENGTH_LONG).show(); }
            });
        }
        @JavascriptInterface public void speak(String t) {
            if (ttsReady) tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, "ao");
            else if (tts == null) { final String tt = t; runOnUiThread(() -> { tts = new TextToSpeech(MainActivity.this, st -> { if (st == TextToSpeech.SUCCESS) { tts.setLanguage(new Locale("ar")); tts.setPitch(0.75f); tts.setSpeechRate(0.85f); ttsReady = true; tts.speak(tt, TextToSpeech.QUEUE_FLUSH, null, "ao"); } }); }); }
        }
        @JavascriptInterface public void vib(int ms) { Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE); if (v != null) v.vibrate(ms); }
        @JavascriptInterface public void setWidget(String json) { Widget.save(MainActivity.this, json); }
        @JavascriptInterface public void compass(boolean on) {
            runOnUiThread(() -> {
                if (sm == null) sm = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
                compassOn = on; sm.unregisterListener(sl);
                if (on) { Sensor s = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR); if (s != null) sm.registerListener(sl, s, SensorManager.SENSOR_DELAY_UI); else Toast.makeText(MainActivity.this, "الموبايل مفيهوش حساس بوصلة", Toast.LENGTH_LONG).show(); }
            });
        }
        @JavascriptInterface public void saveBackup(String json, String name) {
            pendingBackup = json;
            runOnUiThread(() -> { Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("application/json"); i.putExtra(Intent.EXTRA_TITLE, name); startActivityForResult(i, REQ_SAVE); });
        }
        @JavascriptInterface public void pickBackup() {
            runOnUiThread(() -> { Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("*/*"); startActivityForResult(i, REQ_OPEN); });
        }
        @JavascriptInterface public void shareText(String t) {
            runOnUiThread(() -> { Intent i = new Intent(Intent.ACTION_SEND); i.setType("text/plain"); i.putExtra(Intent.EXTRA_TEXT, t); startActivity(Intent.createChooser(i, "ابعت النسخة الاحتياطية")); });
        }
        @JavascriptInterface public String hash(String s) {
            try { java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256"); byte[] d = md.digest(s.getBytes("UTF-8")); StringBuilder sb = new StringBuilder(); for (byte x : d) sb.append(String.format("%02x", x)); return sb.toString(); } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public boolean canBio() { return Bio.can(MainActivity.this); }
        @JavascriptInterface public void bio() { runOnUiThread(() -> Bio.auth(MainActivity.this, wv)); }
        @JavascriptInterface public void secure(boolean on) {
            runOnUiThread(() -> { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE); });
        }
        @JavascriptInterface public void testVoice() { runOnUiThread(() -> ReminderVoice.play(MainActivity.this, "ده اختبار لصوت التذكير", null)); }
        @JavascriptInterface public void pickAdhan() {
            runOnUiThread(() -> { Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("audio/*"); startActivityForResult(i, REQ_ADHAN); });
        }
        @JavascriptInterface public boolean hasAdhan() { return true; }
        @JavascriptInterface public boolean hasCustomAdhan() { return new File(getFilesDir(), "adhan.dat").exists(); }
        @JavascriptInterface public void clearAdhan() { new File(getFilesDir(), "adhan.dat").delete(); }
        @JavascriptInterface public void testAdhan() {
            Intent s = new Intent(MainActivity.this, AdhanService.class); s.putExtra("title", "تجربة الأذان"); s.putExtra("body", "اضغط إيقاف لوقفه");
            try { if (Build.VERSION.SDK_INT >= 26) startForegroundService(s); else startService(s); } catch (Exception e) { Toast.makeText(MainActivity.this, "مقدرتش اشغل الأذان", Toast.LENGTH_LONG).show(); }
        }
        @JavascriptInterface public void stopAdhan() { Intent s = new Intent(MainActivity.this, AdhanService.class); s.setAction("stop"); startService(s); }
        @JavascriptInterface public void pickSound(String key) {
            pendingSnd = key.replaceAll("[^a-z]", "");
            runOnUiThread(() -> { Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT); i.addCategory(Intent.CATEGORY_OPENABLE); i.setType("audio/*"); startActivityForResult(i, REQ_SND); });
        }
        @JavascriptInterface public boolean hasSound(String key) { return new File(getFilesDir(), "snd_" + key.replaceAll("[^a-z]", "") + ".dat").exists(); }
        @JavascriptInterface public void clearSound(String key) { new File(getFilesDir(), "snd_" + key.replaceAll("[^a-z]", "") + ".dat").delete(); }
        @JavascriptInterface public void playClip(String name) { final String n = name.replaceAll("[^a-z_]", ""); runOnUiThread(() -> ReminderVoice.playClip(MainActivity.this, n, null, null)); }
        @JavascriptInterface public void testSalat() {
            ReminderVoice.playRaw(MainActivity.this);
        }
        @JavascriptInterface public void toast(String t) { runOnUiThread(() -> Toast.makeText(MainActivity.this, t, Toast.LENGTH_SHORT).show()); }
        @JavascriptInterface public boolean hasLocation() { return checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == 0; }
    }
}
