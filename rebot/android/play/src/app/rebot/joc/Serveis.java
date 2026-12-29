package app.rebot.joc;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;

import org.json.JSONObject;

/**
 * El que l'aplicació fa amb els serveis de Google, a la versió que va a Google Play. Cada servei té el seu fitxer, i només s'engega si
 * els seus identificadors són a play.properties. El que demana el joc hi arriba per Pont.demana (vegeu web/js/aplicacio.js).
 */
final class Serveis {
    /** El que s'ha de tornar al joc, o null si no s'ha pogut fer. */
    interface Resposta {
        void diu(JSONObject que);
    }

    private final Activity app;
    private final Botiga botiga;
    private final Anuncis anuncis;
    private final Jocs jocs;
    private final Amics amics;

    /** avis: es crida quan arriba una compra que el joc no esperava (per exemple, una que s'ha pagat després en una botiga). */
    Serveis(Activity app, Runnable avis) {
        this.app = app;
        botiga = BuildConfig.COMPRES ? new Botiga(app, BuildConfig.CLAU_PLAY, avis) : null;
        anuncis = BuildConfig.ANUNCI.isEmpty() ? null : new Anuncis(app, BuildConfig.ANUNCI);
        jocs = BuildConfig.JOCS.isEmpty() ? null : new Jocs(app);
        amics = BuildConfig.AMICS_PROJECTE.isEmpty() ? null : new Amics(app, BuildConfig.AMICS_PROJECTE, BuildConfig.AMICS_CLAU);
    }

    /** El que sap fer, separat per comes. */
    String sap() {
        StringBuilder s = new StringBuilder();
        if (botiga != null) s.append("compres,");
        if (anuncis != null) s.append("anuncis,");
        if (jocs != null) s.append("jocs,");
        if (amics != null) s.append("amics,");
        if (!BuildConfig.PRIVADESA.isEmpty()) s.append("privadesa,");
        return s.toString();
    }

    void demana(String que, JSONObject amb, Resposta r) {
        switch (que) {
            case "preus": case "compra": case "pendents": case "guarda": case "consumeix":
                if (botiga != null) botiga.demana(que, amb, r);
                else r.diu(null);
                return;
            case "prepara": case "anunci": case "privacitat":
                if (anuncis != null) anuncis.demana(que, r);
                else r.diu(null);
                return;
            case "entra": case "llista": case "puntua": case "nuvol": case "desa":
                if (jocs != null) jocs.demana(que, amb, r);
                else r.diu(null);
                return;
            case "codi": case "amics": case "enllac": case "oblida":
                if (amics != null) amics.demana(que, amb, r);
                else r.diu(null);
                return;
            case "privadesa":
                r.diu(Botiga.fes("be", obre(BuildConfig.PRIVADESA)));
                return;
            default:
                r.diu(null);
        }
    }

    /** Obre una pàgina al navegador del mòbil. Només les que ja porta l'aplicació: el joc no en pot demanar cap altra. */
    private boolean obre(String pagina) {
        try {
            app.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(pagina)));
            return true;
        } catch (ActivityNotFoundException e) {
            return false;
        }
    }

    /** Si hi ha al davant un anunci: també és un WebView, i si es paren els rellotges de tots, es quedaria quiet. */
    boolean ocupat() {
        return anuncis != null && anuncis.obert();
    }

    void torna() {
        if (botiga != null) botiga.torna();
    }

    void tanca() {
        if (botiga != null) botiga.tanca();
        if (amics != null) amics.tanca();
    }
}
