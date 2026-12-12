package com.omartopia.abuomar.v25;
import android.content.*;
public class BootReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent in) {
        String j = c.getSharedPreferences(Sched.PREF, 0).getString("list", "[]");
        Sched.apply(c, j);
        Widget.refresh(c);
    }
}
