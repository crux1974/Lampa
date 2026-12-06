package com.crux1974.lampa;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.speech.RecognizerIntent;
import android.speech.RecognitionListener;
import android.speech.SpeechRecognizer;
import android.content.pm.PackageManager;
import org.json.JSONObject;
import org.json.JSONArray;
import java.util.ArrayList;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

/** Каганець UA: Lampa з вашого сервера у WebView. Довге «Назад» або «Меню» — зміна адреси.
 *  Вдома (є роутер 192.168.8.1:8095) сам відкриває домашню адресу — тоді працює TorrServer; поза домом — сервер. */
public class MainActivity extends Activity {
    /** Версія для друзів (збирає tools_friends.sh): одразу kaganets.pp.ua, без пошуку домашнього роутера. */
    static final boolean FRIENDS = false;
    static final String DEFAULT_URL = "http://92-5-178-165.sslip.io";
    static final String STYLISH = "https://crux1974.github.io/Lampa/stylish.js";
    static final String HOME_URL = "http://192.168.8.1:8095";
    static final String[] PRESETS = { DEFAULT_URL, HOME_URL, "https://92-5-178-165.sslip.io", "http://lampa.mx" };
    static final String[] PRESET_NAMES = { "Автоматично (вдома — роутер, поза домом — сервер)", "Вдома через роутер (з TorrServer)", "Сервер https", "lampa.mx" };
    WebView web;
    static final int VOICE_REQ = 4711, MIC_REQ = 4712, JUST_REQ = 4713;
    static final String JUST_PKG = "com.justplus.player";
    SpeechRecognizer rec;
    float maxRms = -100;
    String pendingLang = null;

    static void putS(Bundle b, String k, String v) { if (v != null && v.length() > 0 && !"null".equals(v)) b.putString(k, v); }

    void js(String code) { if (web != null) web.evaluateJavascript(code, null); }

    /* Голос без вікна Google: слухаємо самі, проміжний текст одразу показуємо в рядку пошуку */
    boolean isTv() {
        try {
            android.app.UiModeManager m = (android.app.UiModeManager) getSystemService(UI_MODE_SERVICE);
            if (m != null && m.getCurrentModeType() == android.content.res.Configuration.UI_MODE_TYPE_TELEVISION) return true;
        } catch (Exception e) { }
        return getPackageManager().hasSystemFeature("android.software.leanback");
    }

    void startListening(String lang) {
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
            pendingLang = lang == null ? "" : lang;
            requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO}, MIC_REQ);
            return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { js("window.__kgVoiceErr&&window.__kgVoiceErr('none')"); return; }
        try { if (rec != null) { rec.destroy(); rec = null; } } catch (Exception e) { }
        maxRms = -100;
        rec = SpeechRecognizer.createSpeechRecognizer(this);
        rec.setRecognitionListener(new RecognitionListener() {
            public void onReadyForSpeech(Bundle b) { js("window.__kgVoiceReady&&window.__kgVoiceReady()"); }
            public void onBeginningOfSpeech() { }
            public void onRmsChanged(float v) { if (v > maxRms) maxRms = v; }
            public void onBufferReceived(byte[] b) { }
            public void onEndOfSpeech() { }
            public void onEvent(int t, Bundle b) { }
            public void onError(int e) { js("window.__kgVoiceErr&&window.__kgVoiceErr('" + (maxRms < 1 && (e == 6 || e == 7) ? "silent" : String.valueOf(e)) + "')"); }
            public void onPartialResults(Bundle b) {
                ArrayList<String> r = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (r != null && !r.isEmpty() && r.get(0) != null) js("window.__kgVoicePart&&window.__kgVoicePart(" + JSONObject.quote(r.get(0)) + ")");
            }
            public void onResults(Bundle b) {
                ArrayList<String> r = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                String t = (r != null && !r.isEmpty() && r.get(0) != null) ? r.get(0) : "";
                js("window.__kgVoice&&window.__kgVoice(" + JSONObject.quote(t) + ")");
            }
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 2000L);
        i.putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 2000L);
        i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
        i.putExtra("android.speech.extras.SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS", 2000L);
        i.putExtra("android.speech.extras.SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS", 2000L);
        if (lang != null && lang.length() > 0) i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        try { rec.startListening(i); } catch (Exception e) { js("window.__kgVoiceErr&&window.__kgVoiceErr('start')"); }
    }

    @Override public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        super.onRequestPermissionsResult(req, perms, res);
        if (req != MIC_REQ) return;
        if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED && pendingLang != null) startListening(pendingLang);
        else js("window.__kgVoiceErr&&window.__kgVoiceErr('perm')");
        pendingLang = null;
    }


    @Override protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == JUST_REQ) {
            /* Just+ Player повернув, де зупинились — передаємо в Lampa (історія перегляду) */
            try {
                JSONObject r = new JSONObject();
                if (data != null && data.getExtras() != null) {
                    Bundle e = data.getExtras();
                    r.put("uri", e.getString("uri", ""));
                    r.put("index", e.getInt("index", 0));
                    r.put("position", e.containsKey("position_ms") ? e.getLong("position_ms") / 1000.0 : e.getInt("position_sec", 0));
                    r.put("duration", e.containsKey("duration_ms") ? e.getLong("duration_ms") / 1000.0 : e.getInt("duration_sec", 0));
                    r.put("end_by", e.getString("end_by", ""));
                }
                js("window.__kgJustResult&&window.__kgJustResult(" + r.toString() + ")");
            } catch (Exception x) { }
            return;
        }
        if (req != VOICE_REQ || web == null) return;
        String t = "";
        if (res == RESULT_OK && data != null) {
            ArrayList<String> r = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
            if (r != null && !r.isEmpty() && r.get(0) != null) t = r.get(0);
        }
        web.evaluateJavascript("window.__kgVoice&&window.__kgVoice(" + JSONObject.quote(t) + ")", null);
    }
    FrameLayout root;
    View fullView;
    WebChromeClient.CustomViewCallback fullCb;
    SharedPreferences prefs;
    boolean longBack = false;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        prefs = getSharedPreferences("alco", MODE_PRIVATE);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        immersive();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setAllowFileAccess(false);
        if (Build.VERSION.SDK_INT >= 21) s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        // Lampa блокує торренти в «чужих» Android-оболонках (вікно «встановіть APK»).
        // Прибираємо слово Android з User-Agent — тоді Lampa грає торренти вбудованим плеєром, як у браузері.
        s.setUserAgentString(s.getUserAgentString().replaceAll("(?i)android", "Linux") + " AlcopacUA/1.5.5 KaganetsUA");
        CookieManager.getInstance().setAcceptCookie(true);
        if (Build.VERSION.SDK_INT >= 21) CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);

        /* «Вийти» в Lampa: сторінка викликає KgApp.exit() — закриваємо застосунок */
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public void exit() {
                runOnUiThread(() -> { if (Build.VERSION.SDK_INT >= 21) finishAndRemoveTask(); else finish(); });
            }
            /* Голос: системне розпізнавання Android (Google). Результат — у window.__kgVoice(текст) */
            @JavascriptInterface public boolean canVoice() {
                try { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
                catch (Exception e) { return false; }
            }
            @JavascriptInterface public void voice(final String lang) {
                runOnUiThread(() -> startListening(lang));
            }
            /* постійний номер пристрою (не змінюється при оновленні й перевстановленні) — для активації Filmix */
            @JavascriptInterface public String deviceId() {
                try { return android.provider.Settings.Secure.getString(getContentResolver(), android.provider.Settings.Secure.ANDROID_ID); } catch (Exception e) { return ""; }
            }
            /* Встановлені відеоплеєри (VLC, MX, Vimu, Just Player…): список і запуск */
            @JavascriptInterface public String players() {
                org.json.JSONArray a = new org.json.JSONArray();
                try {
                    PackageManager pm = getPackageManager();
                    Intent i = new Intent(Intent.ACTION_VIEW);
                    i.setDataAndType(android.net.Uri.parse("http://localhost/video.mp4"), "video/*");
                    java.util.List<android.content.pm.ResolveInfo> l = pm.queryIntentActivities(i, 0);
                    java.util.HashSet<String> seen = new java.util.HashSet<>();
                    for (android.content.pm.ResolveInfo ri : l) {
                        String pkg = ri.activityInfo.packageName;
                        if (pkg.equals(getPackageName()) || !seen.add(pkg)) continue;
                        JSONObject o = new JSONObject();
                        o.put("pkg", pkg);
                        o.put("name", String.valueOf(ri.loadLabel(pm)));
                        a.put(o);
                    }
                } catch (Exception e) { }
                return a.toString();
            }
            @JavascriptInterface public void play(final String pkg, final String url, final String title, final long pos) {
                runOnUiThread(() -> {
                    try {
                        Intent i = new Intent(Intent.ACTION_VIEW);
                        i.setDataAndType(android.net.Uri.parse(url), "video/*");
                        if (title != null && title.length() > 0) { i.putExtra("title", title); i.putExtra(Intent.EXTRA_TITLE, title); }
                        if (pos > 0) { i.putExtra("position", (int) pos); i.putExtra("from_start", false); }
                        if (pkg != null && pkg.length() > 0) { i.setPackage(pkg); startActivity(i); }
                        else startActivity(Intent.createChooser(i, "Відкрити в плеєрі"));
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Плеєр не запустився", Toast.LENGTH_LONG).show();
                    }
                });
            }
            /* Just+ Player (com.justplus.player): плейлист з назвою, фоном, якостями, субтитрами, серіями */
            @JavascriptInterface public boolean hasJust() {
                try { getPackageManager().getPackageInfo(JUST_PKG, 0); return true; } catch (Exception e) { return false; }
            }
            @JavascriptInterface public void playJust(final String json) {
                runOnUiThread(() -> {
                    try {
                        JSONObject o = new JSONObject(json);
                        Bundle pl = new Bundle();
                        putS(pl, "title", o.optString("title"));
                        putS(pl, "logo", o.optString("logo"));
                        putS(pl, "background", o.optString("background"));
                        pl.putInt("start_index", o.optInt("start_index", 0));
                        JSONObject hd = o.optJSONObject("headers");
                        if (hd != null) {
                            ArrayList<String> h = new ArrayList<>();
                            java.util.Iterator<String> it = hd.keys();
                            while (it.hasNext()) { String k = it.next(); h.add(k); h.add(hd.optString(k)); }
                            pl.putStringArray("headers", h.toArray(new String[0]));
                        }
                        JSONArray items = o.optJSONArray("items");
                        Bundle[] bs = new Bundle[items == null ? 0 : items.length()];
                        for (int i = 0; i < bs.length; i++) {
                            JSONObject it = items.getJSONObject(i);
                            Bundle b = new Bundle();
                            putS(b, "uri", it.optString("uri"));
                            putS(b, "episode_title", it.optString("episode_title"));
                            putS(b, "thumbnail", it.optString("thumbnail"));
                            putS(b, "imdb_id", it.optString("imdb_id"));
                            putS(b, "tmdb_id", it.optString("tmdb_id"));
                            if (it.optInt("season", 0) > 0) b.putInt("season", it.optInt("season"));
                            if (it.optInt("episode", 0) > 0) b.putInt("episode", it.optInt("episode"));
                            if (it.optInt("position_sec", 0) > 0) b.putInt("position_sec", it.optInt("position_sec"));
                            JSONArray q = it.optJSONArray("qualities");
                            if (q != null && q.length() > 0) {
                                Bundle[] qb = new Bundle[q.length()];
                                for (int k = 0; k < qb.length; k++) {
                                    JSONObject x = q.getJSONObject(k); qb[k] = new Bundle();
                                    putS(qb[k], "label", x.optString("label")); putS(qb[k], "uri", x.optString("uri"));
                                }
                                b.putParcelableArray("qualities", qb);
                            }
                            JSONArray sb = it.optJSONArray("subtitles");
                            if (sb != null && sb.length() > 0) {
                                Bundle[] ss = new Bundle[sb.length()];
                                for (int k = 0; k < ss.length; k++) {
                                    JSONObject x = sb.getJSONObject(k); ss[k] = new Bundle();
                                    putS(ss[k], "uri", x.optString("uri")); putS(ss[k], "label", x.optString("label")); putS(ss[k], "language", x.optString("language"));
                                }
                                b.putParcelableArray("subtitles", ss);
                            }
                            bs[i] = b;
                        }
                        pl.putParcelableArray("items", bs);
                        Intent i = new Intent(Intent.ACTION_VIEW);
                        i.setComponent(new android.content.ComponentName(JUST_PKG, "com.brouken.player.PlayerActivity"));
                        i.putExtra("playlist", pl);
                        startActivityForResult(i, JUST_REQ);
                    } catch (Exception e) {
                        Toast.makeText(MainActivity.this, "Just+ Player не запустився", Toast.LENGTH_LONG).show();
                    }
                });
            }
            @JavascriptInterface public void voiceStop() {
                runOnUiThread(() -> { try { if (rec != null) rec.stopListening(); } catch (Exception e) { } });
            }
        }, "KgApp");
        web.setWebViewClient(new WebViewClient() {
            /* Вбудований плагін «ID для сервера» (свій ID пристрою, «Мій Filmix», свої пристрої) */
            @Override public void onPageFinished(WebView v, String u) {
                v.evaluateJavascript(
                    "(function(){function has(n){var a=document.scripts;for(var i=0;i<a.length;i++)if((a[i].src||'').indexOf(n)>=0)return true;return false}" +
                    "function add(id,src){var s=document.createElement('script');s.id=id;s.src=src;document.head.appendChild(s)}" +
                    /* Стильний інтерфейс: чекаємо, поки Lampa підвантажить свої плагіни, щоб не було двох копій */
                    "setTimeout(function(){if(!window.__sui_extra&&!has('/stylish.js')&&!has('stylish2.js'))add('stylish_js','" + STYLISH + "')},5000);})()", null);
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r != null && r.isForMainFrame()) {
                    Toast.makeText(MainActivity.this, "Сервер не відповідає. Перевірте адресу", Toast.LENGTH_LONG).show();
                    showAddress();
                }
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onShowCustomView(View v, CustomViewCallback cb) {
                if (fullView != null) { cb.onCustomViewHidden(); return; }
                fullView = v; fullCb = cb;
                root.addView(v, new FrameLayout.LayoutParams(-1, -1));
                web.setVisibility(View.GONE);
                immersive();
            }
            @Override public void onHideCustomView() { exitFull(); }
        });
        if (b != null) web.restoreState(b); else startAuto();
    }

    String url() { return prefs.getString("url", DEFAULT_URL); }

    /** Автоматично: адреса не задана вручну (порожня, сервер або домашня) — вибираємо самі. */
    boolean auto() { String u = prefs.getString("url", ""); return u.isEmpty() || u.equals(DEFAULT_URL) || u.equals(HOME_URL); }

    void startAuto() {
        if (FRIENDS || !auto()) { web.loadUrl(url()); return; }
        new Thread(() -> {
            final boolean home = homeReachable();
            runOnUiThread(() -> web.loadUrl(home ? HOME_URL : DEFAULT_URL));
        }).start();
    }

    /** Чи є вдома наш роутер з Lampa (192.168.8.1:8095). Чужий роутер з тією ж адресою — не підходить. */
    boolean homeReachable() {
        java.net.HttpURLConnection c = null;
        try {
            c = (java.net.HttpURLConnection) new java.net.URL(HOME_URL + "/").openConnection();
            c.setConnectTimeout(1500);
            c.setReadTimeout(2500);
            c.setRequestProperty("Accept", "text/html");
            if (c.getResponseCode() != 200) return false;
            java.io.InputStream in = c.getInputStream();
            byte[] buf = new byte[16384];
            int n, tot = 0;
            while (tot < buf.length && (n = in.read(buf, tot, buf.length - tot)) > 0) tot += n;
            return new String(buf, 0, tot, "UTF-8").toLowerCase().contains("lampa");
        } catch (Exception e) {
            return false;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    void exitFull() {
        if (fullView == null) return;
        root.removeView(fullView);
        fullView = null;
        web.setVisibility(View.VISIBLE);
        if (fullCb != null) fullCb.onCustomViewHidden();
        fullCb = null;
    }

    void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) immersive(); }

    void showAddress() {
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        int p = (int) (16 * getResources().getDisplayMetrics().density);
        box.setPadding(p, p / 2, p, 0);
        TextView hint = new TextView(this);
        hint.setText(auto() ? "Адреса вибирається сама: вдома — через роутер, поза домом — сервер.\nЩоб задати свою — впишіть її:" : "Адреса вашої Lampa (сервера):");
        box.addView(hint);
        final EditText ed = new EditText(this);
        ed.setSingleLine(true);
        String cur = web.getUrl(); if (cur != null) { int k = cur.indexOf("/", 8); if (k > 0) cur = cur.substring(0, k); }
        ed.setText(cur != null ? cur : url());
        ed.setSelection(ed.getText().length());
        box.addView(ed, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        new AlertDialog.Builder(this)
            .setTitle("Каганець UA — сервер")
            .setView(box)
            .setPositiveButton("Відкрити", (d, w) -> {
                String u = ed.getText().toString().trim();
                if (u.isEmpty()) u = DEFAULT_URL;
                if (!u.startsWith("http://") && !u.startsWith("https://")) u = "http://" + u;
                prefs.edit().putString("url", u).apply();
                web.loadUrl(u);
            })
            .setNeutralButton("Вибрати…", (d, w) -> new AlertDialog.Builder(this)
                .setTitle("Швидкий вибір")
                .setItems(PRESET_NAMES, (d2, i) -> { prefs.edit().putString("url", PRESETS[i]).apply(); if (i == 0) startAuto(); else web.loadUrl(PRESETS[i]); })
                .show())
            .setNegativeButton("Перезавантажити", (d, w) -> web.reload())
            .show();
    }

    @Override public boolean onKeyDown(int code, KeyEvent e) {
        if (code == KeyEvent.KEYCODE_BACK) { e.startTracking(); return true; }
        if (code == KeyEvent.KEYCODE_MENU) { showAddress(); return true; }
        return super.onKeyDown(code, e);
    }
    @Override public boolean onKeyLongPress(int code, KeyEvent e) {
        if (code == KeyEvent.KEYCODE_BACK) { longBack = true; showAddress(); return true; }
        return super.onKeyLongPress(code, e);
    }
    @Override public boolean onKeyUp(int code, KeyEvent e) {
        if (code == KeyEvent.KEYCODE_BACK) {
            if (longBack) { longBack = false; return true; }
            if (e.isTracking() && !e.isCanceled()) back();
            return true;
        }
        return super.onKeyUp(code, e);
    }
    @Override public void onBackPressed() { back(); }

    /** «Назад» передаємо самій Lampa (як Esc), щоб вона закривала меню й екрани по-своєму. */
    void back() {
        if (fullView != null) { exitFull(); return; }
        web.evaluateJavascript(
            "(function(){try{var e=new KeyboardEvent('keydown',{key:'Escape',code:'Escape',keyCode:27,which:27,bubbles:true});" +
            "Object.defineProperty(e,'keyCode',{get:function(){return 27}});Object.defineProperty(e,'which',{get:function(){return 27}});" +
            "document.dispatchEvent(e);return 'ok'}catch(x){return 'no'}})()",
            null);
    }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); immersive(); }
    @Override protected void onDestroy() { try { if (rec != null) rec.destroy(); } catch (Exception e) { } if (web != null) web.destroy(); super.onDestroy(); }
}
