package com.omartopia.abuomar.v25;
import android.app.*;
import android.content.*;
import android.media.*;
import android.os.*;
import java.io.File;
public class AdhanService extends Service {
    MediaPlayer mp;
    @Override public IBinder onBind(Intent i) { return null; }
    @Override public int onStartCommand(Intent in, int flags, int startId) {
        if (in != null && "stop".equals(in.getAction())) { stopSelf(); return START_NOT_STICKY; }
        String title = in != null ? in.getStringExtra("title") : "الأذان";
        String body = in != null ? in.getStringExtra("body") : "";
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel nc = new NotificationChannel("ao_adhan", "الأذان", NotificationManager.IMPORTANCE_LOW);
            nc.setSound(null, null); nm.createNotificationChannel(nc);
        }
        Intent st = new Intent(this, AdhanService.class); st.setAction("stop");
        PendingIntent stop = PendingIntent.getService(this, 7, st, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, "ao_adhan") : new Notification.Builder(this);
        Notif.style(this, b); b.setContentTitle(title).setContentText(body).setContentIntent(open).setOngoing(true)
         .addAction(new Notification.Action.Builder(null, "إيقاف", stop).build());
        startForeground(1001, b.build());
        try {
            if (mp != null) mp.release();
            mp = new MediaPlayer();
            File cf = new File(getFilesDir(), "adhan.dat");
            if (cf.exists()) mp.setDataSource(cf.getAbsolutePath());
            else { android.content.res.AssetFileDescriptor afd = getAssets().openFd("audio/adhan.mp3"); mp.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength()); afd.close(); }
            mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
            mp.setOnCompletionListener(m -> stopSelf());
            mp.setOnErrorListener((m, w, e) -> { stopSelf(); return true; });
            mp.prepare(); mp.start();
            new Handler(Looper.getMainLooper()).postDelayed(() -> stopSelf(), 8 * 60 * 1000);
        } catch (Exception e) { stopSelf(); }
        return START_NOT_STICKY;
    }
    @Override public void onDestroy() { try { if (mp != null) { mp.release(); mp = null; } } catch (Exception e) {} stopForeground(true); super.onDestroy(); }
}
