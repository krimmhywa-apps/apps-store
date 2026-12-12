package com.omartopia.abuomar.v25;
import android.app.*;
import android.content.*;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;
import java.io.File;
public class AlarmReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent in) {
        Widget.refresh(c);
        String title = in.getStringExtra("title"); String body = in.getStringExtra("body");
        int id = in.getIntExtra("id", 1);
        String kind = in.getStringExtra("kind"); if (kind == null) kind = "std";
        if (title == null || title.length() == 0) return;
        if (kind.equals("prayer") && in.getBooleanExtra("adhan", false)) {
            try {
                Intent s = new Intent(c, AdhanService.class);
                s.putExtra("title", title); s.putExtra("body", body);
                if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(s); else c.startService(s);
                return;
            } catch (Exception e) { /* fall through to a normal notification */ }
        }
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        boolean clip = kind.startsWith("clip:");
        boolean salat = kind.equals("salat");
        String ch = clip ? "ao_clip" : (salat ? "ao_salat" : "ao_main");
        Uri su = Uri.parse("android.resource://" + c.getPackageName() + "/raw/salat");
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel nc = new NotificationChannel(ch, salat ? "الصلاة على النبي" : "ابو عمر", salat ? NotificationManager.IMPORTANCE_DEFAULT : NotificationManager.IMPORTANCE_HIGH);
            if (salat) { nc.setSound(su, new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()); nc.enableVibration(false); }
            else nc.enableVibration(true);
            if (clip) { nc = new NotificationChannel(ch, "تنبيه قبل الأذان والإقامة", NotificationManager.IMPORTANCE_DEFAULT); nc.setSound(null, null); nc.enableVibration(false); }
            nm.createNotificationChannel(nc);
        }
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, ch) : new Notification.Builder(c);
        Notif.style(c, b); b.setContentTitle(title).setContentText(body)
         .setStyle(new Notification.BigTextStyle().bigText(body)).setContentIntent(open).setAutoCancel(true);
        if (Build.VERSION.SDK_INT < 26) { b.setPriority(salat ? Notification.PRIORITY_DEFAULT : Notification.PRIORITY_HIGH); if (clip) b.setSound(null); else if (salat) b.setSound(su); else b.setDefaults(Notification.DEFAULT_ALL); }
        nm.notify(id, b.build());
        if (clip) {
            final PendingResult pr = goAsync();
            ReminderVoice.playClip(c, kind.substring(5), body, () -> pr.finish());
            return;
        }
        if (in.getBooleanExtra("voice", false)) {
            final PendingResult pr = goAsync();
            ReminderVoice.play(c, body, () -> pr.finish());
        }
    }
}
