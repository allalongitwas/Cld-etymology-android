package app.rootle.words;

import android.annotation.SuppressLint;
import android.graphics.Color;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.ViewGroup.LayoutParams;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;

import androidx.activity.ComponentActivity;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.SystemBarStyle;
import androidx.annotation.NonNull;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

/** The screens live in assets/www. This hosts them full-screen and offline, and gives them storage, back and buzz. */
public class MainActivity extends ComponentActivity {
    private static final String HOME = "https://appassets.androidplatform.net/assets/www/index.html";
    private static long lastGone = -60_000;
    private WebView web;
    private int top;
    private int bottom;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        SystemBarStyle clear = SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT);
        EdgeToEdge.enable(this, clear, clear);

        web = new WebView(this);
        FrameLayout frame = new FrameLayout(this);
        frame.addView(web, LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT);
        setContentView(frame);

        WebViewAssetLoader assets = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClientCompat() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assets.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(@NonNull WebView view, @NonNull WebResourceRequest request) {
                return !HOME.equals(request.getUrl().toString()); // nothing in the app leads anywhere else
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                sendInsets();
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                // Android sometimes clears the page away to save memory. Progress is saved, so just open it again.
                long now = SystemClock.elapsedRealtime();
                boolean again = now - lastGone > 15_000;
                lastGone = now;
                view.post(() -> {
                    if (isFinishing()) return;
                    if (again) recreate();
                    else finish(); // it keeps failing, so don't reopen for ever
                });
                return true;
            }
        });
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        // Follow the phone's text size, within what the layouts can hold.
        float scale = Math.max(0.9f, Math.min(1.15f, getResources().getConfiguration().fontScale));
        settings.setTextZoom(Math.round(scale * 100));
        web.setVerticalScrollBarEnabled(false);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.addJavascriptInterface(new Phone(this, web), "Phone");

        ViewCompat.setOnApplyWindowInsetsListener(frame, (view, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            int keyboard = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom;
            float px = getResources().getDisplayMetrics().density;
            frame.setPadding(bars.left, 0, bars.right, keyboard);
            top = Math.round(bars.top / px);
            bottom = keyboard > 0 ? 0 : Math.round(bars.bottom / px);
            sendInsets();
            return WindowInsetsCompat.CONSUMED;
        });
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                web.evaluateJavascript("window.appBack ? window.appBack() : false", handled -> {
                    if (!"true".equals(handled)) moveTaskToBack(true);
                });
            }
        });
        web.loadUrl(HOME);
    }

    private void sendInsets() {
        web.evaluateJavascript("window.setInsets && setInsets(" + top + "," + bottom + ")", null);
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.__wake && __wake()", null); // it may be a new day
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }
}
