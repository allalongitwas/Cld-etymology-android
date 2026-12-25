package app.rootle.words;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;

import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.Shadows;
import org.robolectric.annotation.Config;

import java.util.Map;

/** Runs the real Android code: does the page's every file get served from inside the app, and does progress survive? */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = 34)
public class PhoneSideTest {
    private static final String BASE = "https://appassets.androidplatform.net/assets/www/";

    private static WebResourceRequest ask(String url) {
        return new WebResourceRequest() {
            @Override public Uri getUrl() { return Uri.parse(url); }
            @Override public boolean isForMainFrame() { return url.endsWith(".html"); }
            @Override public boolean isRedirect() { return false; }
            @Override public boolean hasGesture() { return false; }
            @Override public String getMethod() { return "GET"; }
            @Override public Map<String, String> getRequestHeaders() { return Map.of(); }
        };
    }

    private static WebView web(MainActivity activity) {
        android.view.ViewGroup content = activity.findViewById(android.R.id.content);
        return (WebView) ((android.view.ViewGroup) content.getChildAt(0)).getChildAt(0);
    }

    @Test
    public void everyFileIsServedFromInsideTheApp() throws Exception {
        MainActivity activity = Robolectric.buildActivity(MainActivity.class).setup().get();
        WebView web = web(activity);
        assertEquals(BASE + "index.html", Shadows.shadowOf(web).getLastLoadedUrl());
        String[][] files = {{"index.html", "text/html"}, {"style.css", "text/css"}, {"lib/preact-htm.js", "javascript"}, {"js/app.js", "javascript"},
                {"js/logic.js", "javascript"}, {"js/parts.js", "javascript"}, {"js/roots.js", "javascript"}, {"js/lessons.js", "javascript"}, {"js/latin.js", "javascript"},
                {"js/lexicon.js", "javascript"}, {"js/art.js", "javascript"}, {"js/scenes.js", "javascript"}, {"fonts/gabarito.woff2", ""}, {"fonts/instrument-sans.woff2", ""}};
        for (String[] f : files) {
            WebResourceResponse r = web.getWebViewClient().shouldInterceptRequest(web, ask(BASE + f[0]));
            assertNotNull(f[0], r);
            assertNotNull(f[0], r.getData());
            assertTrue(f[0] + " is " + r.getMimeType(), String.valueOf(r.getMimeType()).contains(f[1]));
            assertTrue(f[0], r.getData().read() > 0);
        }
        assertNull(web.getWebViewClient().shouldInterceptRequest(web, ask("https://example.com/")));
        assertTrue(web.getWebViewClient().shouldOverrideUrlLoading(web, ask("https://example.com/")));
    }

    @Test
    public void progressSurvivesClosingTheApp() {
        MainActivity first = Robolectric.buildActivity(MainActivity.class).setup().get();
        assertEquals("", new Phone(first, web(first)).load());
        new Phone(first, web(first)).save("{\"v\":1,\"lesson\":3}");
        first.finish();
        MainActivity second = Robolectric.buildActivity(MainActivity.class).setup().get();
        assertEquals("{\"v\":1,\"lesson\":3}", new Phone(second, web(second)).load());
    }
}
