package app.rebot.joc;

import android.app.Activity;

import org.json.JSONObject;

/**
 * El que l'aplicació fa amb els serveis de Google: compres, anuncis, rànquing i amics.
 *
 * Aquesta és la versió de proves, la de l'APK que s'instal·la a mà: no en fa cap, no demana cap permís i no surt a Internet.
 * La de debò, amb la mateixa forma, és a play/src.
 */
final class Serveis {
    /** El que s'ha de tornar al joc, o null si no s'ha pogut fer. */
    interface Resposta {
        void diu(JSONObject que);
    }

    Serveis(Activity app, Runnable avis) {
    }

    /** El que sap fer, separat per comes. */
    String sap() {
        return "";
    }

    void demana(String que, JSONObject amb, Resposta r) {
        r.diu(null);
    }

    /** Si hi ha al davant una pantalla de Google que necessita que els WebView continuïn corrent. */
    boolean ocupat() {
        return false;
    }

    void torna() {
    }

    void tanca() {
    }
}
