package app.rootle.words;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.view.HapticFeedbackConstants;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

/** What the screens can ask the phone for. */
public class Phone {
    private final SharedPreferences prefs;
    private final WebView web;

    Phone(Context context, WebView web) {
        this.prefs = context.getSharedPreferences("rootle", Context.MODE_PRIVATE);
        this.web = web;
    }

    @JavascriptInterface
    public String load() {
        return prefs.getString("save", "");
    }

    @JavascriptInterface
    public void save(String raw) {
        prefs.edit().putString("save", raw).apply();
    }

    @JavascriptInterface
    public void buzz(String kind) {
        int feel = HapticFeedbackConstants.VIRTUAL_KEY;
        if (Build.VERSION.SDK_INT >= 30) feel = "yes".equals(kind) ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.REJECT;
        final int f = feel;
        web.post(() -> web.performHapticFeedback(f));
    }
}
