package app.rebot.joc;

import android.app.Activity;
import android.content.Intent;
import android.util.AtomicFile;
import android.webkit.JavascriptInterface;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * El que el joc pot demanar a l'aplicació (window.RebotApp; vegeu web/js/aplicacio.js).
 *
 * La partida es guarda també en un fitxer propi, partida.json: és l'únic que entra a la còpia de seguretat que Android fa
 * al compte de Google del mòbil (vegeu res/xml/copia.xml i res/xml/copia_11.xml). Quan el joc s'instal·la en un altre mòbil,
 * Android hi torna a posar el fitxer abans que s'obri, i el joc el llegeix.
 */
final class Pont {
    private static final int MAX = 2 * 1024 * 1024; // un desat fa uns quants KB: res més gros no ho és

    /** Fa córrer una línia de JavaScript a la pàgina del joc. */
    interface Pagina {
        void corre(String js);
    }

    private final Activity app;
    private final Serveis serveis;
    private final Pagina pagina;
    private final AtomicFile fitxer;

    Pont(Activity app, Serveis serveis, Pagina pagina) {
        this.app = app;
        this.serveis = serveis;
        this.pagina = pagina;
        fitxer = new AtomicFile(new File(app.getFilesDir(), "partida.json"));
    }

    @JavascriptInterface
    public synchronized boolean guarda(String text) {
        if (text == null || text.isEmpty() || text.length() > MAX) return false;
        FileOutputStream out = null;
        try {
            out = fitxer.startWrite();
            out.write(text.getBytes(StandardCharsets.UTF_8));
            fitxer.finishWrite(out); // o hi és tot, o hi continua havent el d'abans
            return true;
        } catch (IOException e) {
            if (out != null) fitxer.failWrite(out);
            return false;
        }
    }

    @JavascriptInterface
    public synchronized String guardat() {
        try {
            return new String(fitxer.readFully(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            return null; // encara no n'hi ha
        }
    }

    /** Quins serveis de Google hi ha en aquesta versió: compres, anuncis, jocs i amics, separats per comes. */
    @JavascriptInterface
    public String sap() {
        return serveis.sap();
    }

    /** Demana una cosa a un servei. La resposta arriba a window.rebotResposta(id, text), amb un null si no s'ha pogut fer. */
    @JavascriptInterface
    public void demana(final int id, final String que, final String amb) {
        app.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                JSONObject o;
                try {
                    o = new JSONObject(amb == null ? "{}" : amb);
                } catch (JSONException e) {
                    o = new JSONObject();
                }
                serveis.demana(que == null ? "" : que, o, new Serveis.Resposta() {
                    @Override
                    public void diu(JSONObject r) {
                        pagina.corre("window.rebotResposta&&window.rebotResposta(" + id + "," + (r == null ? "null" : JSONObject.quote(r.toString())) + ")");
                    }
                });
            }
        });
    }

    /** Obre el menú de compartir del mòbil. */
    @JavascriptInterface
    public void comparteix(final String text) {
        app.runOnUiThread(new Runnable() {
            @Override
            public void run() {
                Intent que = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
                app.startActivity(Intent.createChooser(que, null));
            }
        });
    }
}
