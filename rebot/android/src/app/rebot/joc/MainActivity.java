package app.rebot.joc;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Rebot: el joc és una pàgina web empaquetada dins l'aplicació (carpeta assets/web).
 * Se serveix des d'una adreça https interna perquè els mòduls, el desat i el so funcionin
 * igual que en un navegador, sense cap connexió a Internet. El que necessita Google (compres, anuncis,
 * rànquing i amics) no hi passa: ho fa Serveis, i només a la versió que va a Google Play.
 */
public class MainActivity extends Activity {
    private static final String HOST = "rebot.joc";
    private static final String START = "https://" + HOST + "/index.html";
    private static final Map<String, String> TYPES = new HashMap<String, String>();

    static {
        TYPES.put("html", "text/html");
        TYPES.put("js", "text/javascript");
        TYPES.put("css", "text/css");
        TYPES.put("json", "application/json");
        TYPES.put("woff2", "font/woff2");
        TYPES.put("png", "image/png");
        TYPES.put("webp", "image/webp");
        TYPES.put("jpg", "image/jpeg");
        TYPES.put("svg", "image/svg+xml");
        TYPES.put("ico", "image/x-icon");
        TYPES.put("mp3", "audio/mpeg");
    }

    private WebView web;
    private Serveis serveis;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);

        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(11, 11, 14));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(new View.OnLongClickListener() {
            @Override
            public boolean onLongClick(View v) {
                // Sense menú de selecció de text, si no és en un camp per escriure: allà ha de poder sortir «Enganxa»
                return web.getHitTestResult().getType() != WebView.HitTestResult.EDIT_TEXT_TYPE;
            }
        });

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // el progrés es desa a localStorage
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setTextZoom(100); // la mida del text no depèn de l'ajust d'accessibilitat del sistema: el joc ja escala sol

        // Arriba una compra que el joc no esperava: que miri què hi ha pagat
        serveis = new Serveis(this, new Runnable() {
            @Override
            public void run() {
                corre("window.rebotPagat&&window.rebotPagat()");
            }
        });
        // Només s'hi carrega la pàgina del joc
        web.addJavascriptInterface(new Pont(this, serveis, new Pont.Pagina() {
            @Override
            public void corre(String js) {
                MainActivity.this.corre(js);
            }
        }), "RebotApp");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String scheme = request.getUrl().getScheme();
                if (!"https".equals(scheme) && !"http".equals(scheme)) return null; // data:, blob:… els resol el mateix WebView
                if (!HOST.equals(request.getUrl().getHost())) return blocked(); // res no surt a Internet
                return asset(request.getUrl().getPath());
            }

            // El joc no surt mai de la seva pàgina
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !HOST.equals(request.getUrl().getHost());
            }

            // Si Android tanca el procés que dibuixa la pàgina (falta de memòria), es torna a crear en lloc de caure.
            // La partida es reprèn des de l'últim desat, que es fa a cada sala.
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                recreate();
                return true;
            }
        });

        setContentView(frame(web));
        backGesture();
        web.loadUrl(START);
    }

    private void corre(String js) {
        if (!isDestroyed()) web.evaluateJavascript(js, null);
    }

    /**
     * El marc del joc. Amb Android 15 i posteriors l'aplicació ocupa tota la pantalla, també darrere de la càmera:
     * el marc s'aparta d'aquest tros perquè no tapi els cors ni l'or. En versions anteriors ja ho fa el sistema.
     */
    private View frame(View game) {
        FrameLayout box = new FrameLayout(this);
        box.setBackgroundColor(Color.rgb(11, 11, 14));
        box.addView(game, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        if (Build.VERSION.SDK_INT >= 30) {
            box.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override
                public WindowInsets onApplyWindowInsets(View v, WindowInsets all) {
                    Insets cut = all.getInsets(WindowInsets.Type.displayCutout());
                    v.setPadding(cut.left, cut.top, cut.right, cut.bottom);
                    return WindowInsets.CONSUMED;
                }
            });
        }
        return box;
    }

    /** Des d'Android 13 el gest d'enrere arriba per aquí; des d'Android 16, només per aquí. */
    private void backGesture() {
        if (Build.VERSION.SDK_INT < 33) return;
        getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, new OnBackInvokedCallback() {
            @Override
            public void onBackInvoked() {
                goBack();
            }
        });
    }

    /** Un fitxer del joc, llegit de dins l'aplicació. */
    private WebResourceResponse asset(String path) {
        if (path == null || path.isEmpty() || "/".equals(path)) path = "/index.html";
        if (path.contains("..")) return missing();
        int dot = path.lastIndexOf('.');
        String type = dot < 0 ? null : TYPES.get(path.substring(dot + 1).toLowerCase(Locale.ROOT));
        if (type == null) return missing();
        try {
            InputStream in = getAssets().open("web" + path);
            boolean text = type.startsWith("text/") || type.endsWith("json") || type.endsWith("xml");
            WebResourceResponse r = new WebResourceResponse(type, text ? "utf-8" : null, in);
            Map<String, String> headers = new HashMap<String, String>();
            headers.put("Cache-Control", "no-cache");
            r.setResponseHeaders(headers);
            return r;
        } catch (IOException e) {
            return missing();
        }
    }

    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<String, String>(), new java.io.ByteArrayInputStream(new byte[0]));
    }

    private static WebResourceResponse blocked() {
        return new WebResourceResponse("text/plain", "utf-8", 403, "Forbidden", new HashMap<String, String>(), new java.io.ByteArrayInputStream(new byte[0]));
    }

    /** Pantalla completa, sense barres del sistema. */
    @SuppressWarnings("deprecation")
    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars == null) return;
            bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            bars.hide(WindowInsets.Type.systemBars());
            return;
        }
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.resumeTimers();
        web.onResume();
        web.evaluateJavascript("window.rebotTorna&&window.rebotTorna()", null);
        serveis.torna();
        immersive();
    }

    @Override
    protected void onPause() {
        // El joc es posa en pausa i el so calla (la pàgina també rep l'avís que queda amagada)
        web.evaluateJavascript("window.rebotAmaga&&window.rebotAmaga()", null);
        web.onPause();
        if (!serveis.ocupat()) web.pauseTimers(); // atura tots els WebView de l'aplicació, també el d'un anunci
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        serveis.tanca();
        if (web.getParent() != null) ((android.view.ViewGroup) web.getParent()).removeView(web);
        web.destroy();
        super.onDestroy();
    }

    @Override
    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        goBack(); // Android 12 i anteriors; als altres, el gest es rep a onCreate
    }

    /** El botó «enrere» tanca panells o posa la pausa; des del campament, surt del joc. */
    private void goBack() {
        web.evaluateJavascript("(function(){try{return !!(window.rebotBack&&window.rebotBack())}catch(e){return false}})()", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String handled) {
                if (!"true".equals(handled)) moveTaskToBack(true);
            }
        });
    }
}
