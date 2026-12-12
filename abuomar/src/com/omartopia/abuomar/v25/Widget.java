package com.omartopia.abuomar.v25;
import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.*;
import org.json.*;
public class Widget extends AppWidgetProvider {
    static final String PREF = "ao_widget";
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }
    public static void save(Context c, String json) { c.getSharedPreferences(PREF, 0).edit().putString("d", json).apply(); refresh(c); }
    public static void refresh(Context c) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(c);
            int[] ids = m.getAppWidgetIds(new ComponentName(c, Widget.class));
            if (ids.length == 0) return;
            String title = "افتح ابو عمر", time = "--", tasks = "";
            JSONObject o = new JSONObject(c.getSharedPreferences(PREF, 0).getString("d", "{}"));
            JSONArray pr = o.optJSONArray("p");
            long now = System.currentTimeMillis();
            if (pr != null) for (int i = 0; i < pr.length(); i++) {
                JSONObject p = pr.getJSONObject(i);
                if (p.getLong("t") > now) {
                    title = "الصلاة الجاية: " + p.getString("n");
                    time = new SimpleDateFormat("h:mm a", new Locale("ar", "EG")).format(new Date(p.getLong("t")));
                    break;
                }
            }
            JSONArray tk = o.optJSONArray("k");
            if (tk != null && tk.length() > 0) {
                StringBuilder sb = new StringBuilder("مهام النهارده:");
                for (int i = 0; i < tk.length() && i < 3; i++) sb.append("\n• ").append(tk.getString(i));
                tasks = sb.toString();
            } else tasks = "مفيش مهام مفتوحة ✅";
            for (int id : ids) {
                RemoteViews rv = new RemoteViews(c.getPackageName(), R_layout(c));
                rv.setTextViewText(res(c, "wt"), title);
                rv.setTextViewText(res(c, "wp"), time);
                rv.setTextViewText(res(c, "wk"), tasks);
                PendingIntent pi = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
                rv.setOnClickPendingIntent(res(c, "root"), pi);
                m.updateAppWidget(id, rv);
            }
        } catch (Exception e) {}
    }
    static int res(Context c, String n) { return c.getResources().getIdentifier(n, "id", c.getPackageName()); }
    static int R_layout(Context c) { return c.getResources().getIdentifier("widget", "layout", c.getPackageName()); }
}
