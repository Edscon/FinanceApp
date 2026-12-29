package app.rebot.joc;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * Els codis d'amic, en una base de dades de Firebase (Firestore). S'hi guarda el mínim: els codis, i quants jocs els han fet servir.
 * Cada joc hi entra amb un usuari anònim, sense nom ni correu. Qui pot fer què ho diuen les regles de servidor/firestore.rules.
 *
 * codis/{codi}: { amo }           el codi d'algú
 * codis/{codi}/qui/{usuari}       un joc que ha entrat amb aquest codi
 * fets/{usuari}: { de }           el codi que ha fet servir cada joc: un i prou
 * Tot el que és d'un joc es pot esborrar des d'Ajustos › Privacitat (vegeu `oblida`).
 *
 * No depèn d'Android: tools/convits prova aquest mateix fitxer contra el simulador de Firebase.
 */
final class Convits {
    /** On es recorda l'usuari anònim d'una vegada a l'altra. */
    interface Memoria {
        String llegeix(String k);

        void escriu(String k, String v);
    }

    static final String SIGNES = "[A-HJKMNP-Z2-9]{8}";

    private final String clau;
    private final String entrades;
    private final String testimonis;
    private final String documents;
    private final String arrel;
    private final Memoria memoria;
    private String testimoni;
    private String usuari;
    private long caduca;

    Convits(String projecte, String clau, Memoria memoria) {
        this(projecte, clau, memoria, "https://identitytoolkit.googleapis.com", "https://securetoken.googleapis.com", "https://firestore.googleapis.com");
    }

    Convits(String projecte, String clau, Memoria memoria, String entrades, String testimonis, String magatzem) {
        this.clau = clau;
        this.memoria = memoria;
        this.entrades = entrades;
        this.testimonis = testimonis;
        arrel = "projects/" + projecte + "/databases/(default)/documents";
        documents = magatzem + "/v1/" + arrel;
    }

    /** Apunta que aquest joc ha entrat amb el codi d'un amic. Fals si el codi no és de ningú, o si aquest joc ja n'havia fet servir un. */
    boolean fesServir(String codi) throws IOException, JSONException {
        if (!codi.matches(SIGNES)) return false;
        entra();
        JSONArray w = new JSONArray()
                .put(escriu("codis/" + codi + "/qui/" + usuari, new JSONObject()))
                .put(escriu("fets/" + usuari, new JSONObject().put("de", text(codi))));
        int estat = demana(documents + ":commit", new JSONObject().put("writes", w).toString(), "application/json", testimoni).estat;
        if (estat == 200) return true;
        if (estat == 403 || estat == 404 || estat == 409 || estat == 400) return false;
        throw new IOException("Firestore: " + estat);
    }

    /** Quants jocs han entrat amb el codi propi. El primer cop, el codi hi queda apuntat. */
    int quants(String codi) throws IOException, JSONException {
        if (!codi.matches(SIGNES)) return 0;
        entra();
        // Si ja hi era, no passa res: hi continua com estava
        demana(documents + ":commit", new JSONObject().put("writes", new JSONArray().put(escriu("codis/" + codi, new JSONObject().put("amo", text(usuari))))).toString(), "application/json", testimoni);
        String q = "{\"structuredAggregationQuery\":{\"structuredQuery\":{\"from\":[{\"collectionId\":\"qui\"}]},\"aggregations\":[{\"alias\":\"n\",\"count\":{}}]}}";
        Resposta r = demana(documents + "/codis/" + codi + ":runAggregationQuery", q, "application/json", testimoni);
        if (r.estat != 200) throw new IOException("Firestore: " + r.estat);
        return new JSONArray(r.text).getJSONObject(0).getJSONObject("result").getJSONObject("aggregateFields").getJSONObject("n").getInt("integerValue");
    }

    /**
     * Esborra tot el que hi ha d'aquest joc: el seu codi, amb quin va entrar i l'usuari anònim. Si no hi ha res, ja està fet. No es crea cap usuari
     * nou per esborrar-lo.
     */
    void oblida(String codi) throws IOException, JSONException {
        if (memoria.llegeix("usuari") == null) return;
        entra();
        JSONArray w = new JSONArray();
        JSONObject fet = llegeix("fets/" + usuari);
        if (fet != null) {
            w.put(new JSONObject().put("delete", arrel + "/codis/" + fet.getJSONObject("de").getString("stringValue") + "/qui/" + usuari));
            w.put(new JSONObject().put("delete", arrel + "/fets/" + usuari));
        }
        JSONObject propi = codi.matches(SIGNES) ? llegeix("codis/" + codi) : null;
        if (propi != null && usuari.equals(propi.getJSONObject("amo").getString("stringValue"))) w.put(new JSONObject().put("delete", arrel + "/codis/" + codi));
        if (w.length() > 0) {
            int estat = demana(documents + ":commit", new JSONObject().put("writes", w).toString(), "application/json", testimoni).estat;
            if (estat != 200) throw new IOException("Firestore: " + estat);
        }
        int estat = demana(entrades + "/v1/accounts:delete?key=" + clau, new JSONObject().put("idToken", testimoni).toString(), "application/json", null).estat;
        if (estat != 200) throw new IOException("Firebase: " + estat);
        testimoni = null;
        usuari = null;
        memoria.escriu("usuari", null);
    }

    /** Els camps d'un document, o null si no hi és. */
    private JSONObject llegeix(String on) throws IOException, JSONException {
        Resposta r = demana(documents + "/" + on, null, null, testimoni);
        if (r.estat == 404) return null;
        if (r.estat != 200) throw new IOException("Firestore: " + r.estat);
        return new JSONObject(r.text).getJSONObject("fields");
    }

    // ---------- L'usuari anònim ----------

    private void entra() throws IOException, JSONException {
        if (testimoni != null && System.currentTimeMillis() < caduca) return;
        String abans = memoria.llegeix("usuari");
        if (abans != null) {
            Resposta r = demana(testimonis + "/v1/token?key=" + clau, "grant_type=refresh_token&refresh_token=" + URLEncoder.encode(abans, "UTF-8"), "application/x-www-form-urlencoded", null);
            if (r.estat == 200) {
                JSONObject o = new JSONObject(r.text);
                recorda(o.getString("id_token"), o.getString("user_id"), o.getString("refresh_token"), o.getLong("expires_in"));
                return;
            }
            if (r.estat >= 500) throw new IOException("Firebase: " + r.estat);
        }
        Resposta r = demana(entrades + "/v1/accounts:signUp?key=" + clau, "{\"returnSecureToken\":true}", "application/json", null);
        if (r.estat != 200) throw new IOException("Firebase: " + r.estat);
        JSONObject o = new JSONObject(r.text);
        recorda(o.getString("idToken"), o.getString("localId"), o.getString("refreshToken"), o.getLong("expiresIn"));
    }

    private void recorda(String t, String qui, String refresca, long segons) {
        testimoni = t;
        usuari = qui;
        caduca = System.currentTimeMillis() + (segons - 60) * 1000;
        memoria.escriu("usuari", refresca);
    }

    // ---------- Xarxa ----------

    private JSONObject escriu(String on, JSONObject camps) throws JSONException {
        return new JSONObject().put("update", new JSONObject().put("name", arrel + "/" + on).put("fields", camps)).put("currentDocument", new JSONObject().put("exists", false));
    }

    private static JSONObject text(String t) throws JSONException {
        return new JSONObject().put("stringValue", t);
    }

    private static final class Resposta {
        int estat;
        String text = "";
    }

    /** cos: el que s'hi envia, o null si només es llegeix. */
    private static Resposta demana(String on, String cos, String tipus, String testimoni) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(on).openConnection();
        try {
            c.setConnectTimeout(8000);
            c.setReadTimeout(8000);
            if (testimoni != null) c.setRequestProperty("Authorization", "Bearer " + testimoni);
            if (cos != null) {
                c.setRequestMethod("POST");
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", tipus);
                c.getOutputStream().write(cos.getBytes(StandardCharsets.UTF_8));
            }
            Resposta r = new Resposta();
            r.estat = c.getResponseCode();
            InputStream in = r.estat < 400 ? c.getInputStream() : c.getErrorStream();
            if (in != null) {
                ByteArrayOutputStream tot = new ByteArrayOutputStream();
                byte[] b = new byte[4096];
                for (int n; (n = in.read(b)) > 0; ) tot.write(b, 0, n);
                r.text = tot.toString("UTF-8");
            }
            return r;
        } finally {
            c.disconnect();
        }
    }
}
