package br.com.dobradinha.jogo;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Base64;
import android.view.Display;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.security.cert.CertificateFactory;

/** Casca nativa mínima: tela cheia, taxa de atualização máxima e o jogo na GPU. */
public class MainActivity extends Activity {
    private static final String HOST = "jogo.dobradinha.localhost", HOME = "https://" + HOST + "/";
    // De onde vêm as versões novas do jogo; a segunda é reserva da primeira.
    private static final String[] FONTES = {"https://mopemusic.github.io/dobradinha/", "https://raw.githubusercontent.com/mopemusic/dobradinha/main/"};
    private static final long INTERVALO = 15 * 60000;
    private static final int SAVE = 1, OPEN = 2, CAMERA = 3;
    private WebView web;
    private Atualiza atualiza;
    private String nova;
    private long buscou = -INTERVALO;
    private boolean buscando;
    private byte[] saving;
    private PermissionRequest camera;
    private ValueCallback<Uri[]> opening;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        Window w = getWindow();
        w.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        WindowManager.LayoutParams lp = w.getAttributes();
        if (Build.VERSION.SDK_INT >= 28) lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        // 90/120/144 Hz quando a tela oferece, sem mudar a resolução.
        Display d = getWindowManager().getDefaultDisplay();
        Display.Mode now = d.getMode(), best = now;
        for (Display.Mode m : d.getSupportedModes())
            if (m.getPhysicalWidth() == now.getPhysicalWidth() && m.getPhysicalHeight() == now.getPhysicalHeight() && m.getRefreshRate() > best.getRefreshRate()) best = m;
        lp.preferredDisplayModeId = best.getModeId();
        w.setAttributes(lp);

        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);
        try {
            @SuppressWarnings("deprecation") PackageInfo eu = getPackageManager().getPackageInfo(getPackageName(), PackageManager.GET_SIGNATURES);
            atualiza = new Atualiza(getNoBackupFilesDir(), eu.versionCode, CertificateFactory.getInstance("X.509")
                    .generateCertificate(new ByteArrayInputStream(eu.signatures[0].toByteArray())).getPublicKey(), FONTES);
        } catch (Exception e) { atualiza = null; }
        web = new WebView(this);
        web.setBackgroundColor(0xff051b2c);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setLongClickable(false);
        if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.addJavascriptInterface(new Bridge(), "App");
        web.setWebViewClient(new WebViewClient() {
            // O jogo sai do APK, ou da versão mais nova já baixada, com origem https fixa (progresso salvo e WebRTC funcionam).
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (!HOST.equals(r.getUrl().getHost())) return null;
                try {
                    if ("/".equals(r.getUrl().getPath())) {
                        byte[] baixado = atualiza == null ? null : atualiza.abre();
                        return new WebResourceResponse("text/html", "utf-8", baixado == null ? getAssets().open("jogo.html") : new ByteArrayInputStream(baixado));
                    }
                } catch (IOException e) { }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Nada aqui", null, new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOST.equals(r.getUrl().getHost()); }
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail x) { recreate(); return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            // Câmera só para o leitor de QR, e só para a página do próprio jogo.
            @Override public void onPermissionRequest(final PermissionRequest r) {
                boolean video = r.getResources().length == 1 && PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r.getResources()[0]);
                if (!video || !HOST.equals(r.getOrigin().getHost())) { r.deny(); return; }
                if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) { r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); return; }
                if (camera != null) camera.deny();
                camera = r;
                requestPermissions(new String[]{Manifest.permission.CAMERA}, CAMERA);
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r) { if (camera == r) camera = null; }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (opening != null) opening.onReceiveValue(null);
                opening = cb;
                // Gerenciadores de arquivo nem sempre reconhecem .json, então aceita qualquer tipo.
                return launch(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), OPEN);
            }
        });
        setContentView(web);
        web.loadUrl(HOME);
    }

    private boolean launch(Intent i, int code) {
        try { startActivityForResult(i, code); return true; }
        catch (RuntimeException e) { Toast.makeText(this, "Nenhum app de arquivos encontrado", Toast.LENGTH_LONG).show(); onActivityResult(code, RESULT_CANCELED, null); return true; }
    }

    /** Procura versão nova em segundo plano; se já há uma baixada, entra nela quando o jogo está parado na tela inicial. */
    private void atualizar() {
        if (nova != null) {
            web.evaluateJavascript("window.podeTrocar?podeTrocar():false", new ValueCallback<String>() {
                @Override public void onReceiveValue(String sim) { if ("true".equals(sim) && nova != null) { nova = null; web.loadUrl(HOME); } }
            });
            return;
        }
        long agora = SystemClock.elapsedRealtime();
        if (atualiza == null || buscando || agora - buscou < INTERVALO) return;
        buscando = true; buscou = agora;
        new Thread(new Runnable() { @Override public void run() {
            final String nome = atualiza.busca();
            runOnUiThread(new Runnable() { @Override public void run() {
                buscando = false;
                if (nome == null || isDestroyed()) return;
                nova = nome;
                web.evaluateJavascript("window.novaVersao&&novaVersao()", null);
            } });
        } }).start();
    }

    private class Bridge {
        @JavascriptInterface public void pronto() { if (atualiza != null) atualiza.confirma(); }
        @JavascriptInterface public void rotate(final String to) {
            runOnUiThread(new Runnable() { @Override public void run() {
                setRequestedOrientation("land".equals(to) ? ActivityInfo.SCREEN_ORIENTATION_LANDSCAPE : "land2".equals(to) ? ActivityInfo.SCREEN_ORIENTATION_REVERSE_LANDSCAPE
                        : "port".equals(to) ? ActivityInfo.SCREEN_ORIENTATION_PORTRAIT : ActivityInfo.SCREEN_ORIENTATION_FULL_USER);
            } });
        }
        @JavascriptInterface public void copy(final String text) {
            runOnUiThread(new Runnable() { @Override public void run() { clipboard().setPrimaryClip(ClipData.newPlainText("Fase do Dobradinha", text)); } });
        }
        @JavascriptInterface public String paste() {
            try {
                ClipData c = clipboard().getPrimaryClip();
                return c == null || c.getItemCount() == 0 ? "" : String.valueOf(c.getItemAt(0).coerceToText(MainActivity.this));
            } catch (RuntimeException e) { return ""; }
        }
        @JavascriptInterface public void share(final String text, final String png) {
            boolean image = false;
            if (png != null && !png.isEmpty()) try (OutputStream o = new FileOutputStream(new File(getCacheDir(), "fase.png"))) { o.write(Base64.decode(png, Base64.DEFAULT)); image = true; } catch (IOException e) { }
            final Intent i = new Intent(Intent.ACTION_SEND).setType(image ? "image/png" : "text/plain").putExtra(Intent.EXTRA_TEXT, text);
            if (image) { i.putExtra(Intent.EXTRA_STREAM, Imagem.URI).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(ClipData.newRawUri("", Imagem.URI)); }
            runOnUiThread(new Runnable() { @Override public void run() { try { startActivity(Intent.createChooser(i, "Enviar fase")); } catch (RuntimeException e) { Toast.makeText(MainActivity.this, "Não foi possível enviar", Toast.LENGTH_LONG).show(); } } });
        }
        @JavascriptInterface public void savePng(String name, String png) { store(name, Base64.decode(png, Base64.DEFAULT), "image/png"); }
        @JavascriptInterface public void save(String name, String text, String type) { store(name, text.getBytes(StandardCharsets.UTF_8), type); }
        private ClipboardManager clipboard() { return (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE); }
        private void store(final String name, final byte[] data, final String type) {
            runOnUiThread(new Runnable() { @Override public void run() {
                saving = data;
                launch(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(type).putExtra(Intent.EXTRA_TITLE, name), SAVE);
            } });
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        if (code != CAMERA || camera == null) return;
        PermissionRequest r = camera;
        camera = null;
        if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED) r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); else r.deny();
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == OPEN && opening != null) { opening.onReceiveValue(uri == null ? null : new Uri[]{uri}); opening = null; }
        if (code == SAVE) {
            if (uri != null && saving != null) {
                try (OutputStream o = getContentResolver().openOutputStream(uri)) { o.write(saving); Toast.makeText(this, "Salvo", Toast.LENGTH_SHORT).show(); }
                catch (Exception e) { Toast.makeText(this, "Não foi possível salvar", Toast.LENGTH_LONG).show(); }
            }
            saving = null;
        }
    }

    @SuppressWarnings("deprecation") @Override public void onBackPressed() {
        web.evaluateJavascript("window.onAppBack?onAppBack():false", new ValueCallback<String>() {
            @Override public void onReceiveValue(String handled) { if (!"true".equals(handled)) finish(); }
        });
    }

    @SuppressWarnings("deprecation") @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (!focus) return;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        web.requestFocus();
    }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); atualizar(); }
    @Override protected void onDestroy() { ((ViewGroup) web.getParent()).removeView(web); web.destroy(); super.onDestroy(); }
}
