package com.omartopia.abuomar.v25;
import android.app.*;
import android.content.*;
import org.json.*;
public class Sched {
    static final String PREF = "ao_alarms";
    public static void apply(Context c, String json) {
        SharedPreferences sp = c.getSharedPreferences(PREF, 0);
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        try {
            JSONArray old = new JSONArray(sp.getString("list", "[]"));
            for (int i = 0; i < old.length(); i++) am.cancel(pi(c, old.getJSONObject(i).getInt("id"), "", "", false, "", false));
        } catch (Exception e) {}
        sp.edit().putString("list", json).apply();
        long now = System.currentTimeMillis();
        try {
            JSONArray a = new JSONArray(json);
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                long t = o.getLong("t");
                if (t <= now) continue;
                PendingIntent show = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
                am.setAlarmClock(new AlarmManager.AlarmClockInfo(t, show), pi(c, o.getInt("id"), o.optString("title"), o.optString("body"), o.optInt("v", 0) == 1, o.optString("kd", "std"), o.optInt("ad", 0) == 1));
            }
        } catch (Exception e) {}
    }
    static PendingIntent pi(Context c, int id, String title, String body, boolean voice, String kind, boolean adhan) {
        Intent i = new Intent(c, AlarmReceiver.class);
        i.setAction("ao.alarm." + id);
        i.putExtra("id", id); i.putExtra("title", title); i.putExtra("body", body);
        i.putExtra("voice", voice); i.putExtra("kind", kind); i.putExtra("adhan", adhan);
        return PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
}
