package com.omartopia.abuomar.v25;
import android.app.Notification;
import android.content.Context;
import android.graphics.*;
public class Notif {
    static Bitmap big;
    static void style(Context c, Notification.Builder b) {
        int ic = c.getResources().getIdentifier("ic_stat", "drawable", c.getPackageName());
        b.setSmallIcon(ic != 0 ? ic : android.R.drawable.ic_popup_reminder);
        try {
            if (big == null) { int id = c.getResources().getIdentifier("photo_s", "drawable", c.getPackageName()); big = BitmapFactory.decodeResource(c.getResources(), id); }
            if (big != null) b.setLargeIcon(big);
        } catch (Throwable e) {}
        b.setColor(0xFFE3B653).setSubText("ابو عمر").setShowWhen(true);
    }
}
