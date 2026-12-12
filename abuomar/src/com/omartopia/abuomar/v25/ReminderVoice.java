package com.omartopia.abuomar.v25;
import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.media.*;
import android.os.Handler;
import android.os.Looper;
import android.speech.tts.*;
import java.util.*;
public class ReminderVoice {
    static TextToSpeech tts;
    public static void play(final Context c0, final String text, final Runnable done) {
        final Context c = c0.getApplicationContext();
        final Handler h = new Handler(Looper.getMainLooper());
        final boolean[] fin = {false};
        final Runnable end = () -> { if (fin[0]) return; fin[0] = true; try { if (tts != null) { tts.stop(); tts.shutdown(); tts = null; } } catch (Exception e) {} if (done != null) done.run(); };
        h.postDelayed(end, 14000);
        try {
            final MediaPlayer mp = new MediaPlayer();
            src(c, mp, "rem");
            mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            mp.setOnCompletionListener(m -> { m.release(); speak(c, text, h, end); });
            mp.setOnErrorListener((m, w, e) -> { m.release(); speak(c, text, h, end); return true; });
            mp.prepare(); mp.start();
        } catch (Exception e) { speak(c, text, h, end); }
    }
    static void src(Context c, MediaPlayer mp, String name) throws Exception {
        java.io.File f = new java.io.File(c.getFilesDir(), "snd_" + name + ".dat");
        if (f.exists() && f.length() > 0) { mp.setDataSource(f.getPath()); return; }
        String[] tries = new String[]{name, name.startsWith("pre_") ? "pre" : name, "rem"};
        for (String t : tries) {
            try {
                AssetFileDescriptor afd = c.getAssets().openFd("audio/" + t + ".mp3");
                mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
                afd.close();
                return;
            } catch (Exception e) { }
        }
        throw new Exception("no clip " + name);
    }
    public static void playClip(final Context c0, final String name, final String text, final Runnable done) {
        final Context c = c0.getApplicationContext();
        final Handler h = new Handler(Looper.getMainLooper());
        final boolean[] fin = {false};
        final Runnable end = () -> { if (fin[0]) return; fin[0] = true; try { if (tts != null) { tts.stop(); tts.shutdown(); tts = null; } } catch (Exception e) {} if (done != null) done.run(); };
        h.postDelayed(end, 12000);
        try {
            final MediaPlayer mp = new MediaPlayer();
            src(c, mp, name);
            mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            mp.setOnCompletionListener(m -> { m.release(); end.run(); });
            mp.setOnErrorListener((m, w, e) -> { m.release(); speak(c, text, h, end); return true; });
            mp.prepare(); mp.start();
        } catch (Exception e) { speak(c, text, h, end); }
    }
    public static void playRaw(Context c) {
        try {
            MediaPlayer mp = MediaPlayer.create(c.getApplicationContext(), c.getResources().getIdentifier("salat", "raw", c.getPackageName()));
            mp.setOnCompletionListener(m -> m.release()); mp.start();
        } catch (Exception e) {}
    }
    static void speak(final Context c, final String text, final Handler h, final Runnable end) {
        if (text == null) { end.run(); return; }
        try {
            tts = new TextToSpeech(c, st -> {
                try {
                    if (st != TextToSpeech.SUCCESS) { end.run(); return; }
                    int r = tts.setLanguage(new Locale("ar"));
                    if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) { end.run(); return; }
                    boolean male = false;
                    try {
                        for (Voice v : tts.getVoices()) {
                            String n = v.getName().toLowerCase();
                            if (v.getLocale().getLanguage().equals("ar") && n.contains("male") && !n.contains("female")) { tts.setVoice(v); male = true; break; }
                        }
                    } catch (Exception e) {}
                    if (!male) tts.setPitch(0.75f);
                    tts.setSpeechRate(0.9f);
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        public void onStart(String id) {}
                        public void onDone(String id) { h.post(end); }
                        public void onError(String id) { h.post(end); }
                    });
                    
                    tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "rem");
                } catch (Exception e) { end.run(); }
            });
        } catch (Exception e) { end.run(); }
    }
}
