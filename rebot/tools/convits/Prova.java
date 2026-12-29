package app.rebot.joc;

import java.util.HashMap;
import java.util.Map;

/** Prova dels codis d'amic: el mateix Convits del joc i les mateixes regles, contra el simulador de Firebase. Vegeu prova.sh. */
public final class Prova {
    private static int be;

    private static void igual(Object a, Object b, String que) {
        if (!a.equals(b)) throw new AssertionError(que + ": surt " + a + " i havia de sortir " + b);
        be++;
        System.out.println("  ok · " + que);
    }

    private static Convits joc(final Map<String, String> m) {
        String auth = "http://127.0.0.1:9099/";
        return new Convits("demo-rebot", "clau", new Convits.Memoria() {
            @Override
            public String llegeix(String k) {
                return m.get(k);
            }

            @Override
            public void escriu(String k, String v) {
                m.put(k, v);
            }
        }, auth + "identitytoolkit.googleapis.com", auth + "securetoken.googleapis.com", "http://127.0.0.1:8787");
    }

    public static void main(String[] args) throws Exception {
        Map<String, String> calaix = new HashMap<>();
        Convits anna = joc(calaix);
        Convits biel = joc(new HashMap<String, String>());
        Convits cesc = joc(new HashMap<String, String>());

        igual(biel.fesServir("ABCD2345"), false, "un codi que no és de ningú no val");
        igual(anna.quants("ABCD2345"), 0, "el primer cop, el codi queda apuntat i no l'ha fet servir ningú");
        igual(anna.fesServir("ABCD2345"), false, "el codi propi no val");
        igual(biel.fesServir("ABCD2345"), true, "un amic el fa servir");
        igual(anna.quants("ABCD2345"), 1, "i compta");
        igual(biel.fesServir("ABCD2345"), false, "dos cops, no");
        igual(cesc.quants("WXYZ6789"), 0, "un altre codi");
        igual(biel.fesServir("WXYZ6789"), false, "i el d'un altre, tampoc: un codi per joc");
        igual(cesc.quants("WXYZ6789"), 0, "no hi queda res a mitges");
        igual(cesc.fesServir("ABCD2345"), true, "un segon amic");
        igual(joc(calaix).quants("ABCD2345"), 2, "tancar el joc i tornar-hi: es continua sent el mateix");
        igual(biel.quants("ABCD2345"), 2, "demanar un codi que ja és d'algú no el canvia de mans");
        igual(anna.fesServir("abcd2345") || anna.fesServir("ABCD234") || anna.fesServir("ABCD23450"), false, "codis mal escrits");

        Map<String, String> meu = new HashMap<>();
        Convits dora = joc(meu);
        dora.oblida("GHJK2345");
        igual(meu.isEmpty(), true, "qui no ha fet servir mai els codis no té res per esborrar, i no se'n crea cap usuari");
        igual(dora.quants("GHJK2345"), 0, "un codi nou");
        igual(dora.fesServir("ABCD2345"), true, "que entra amb el d'un amic");
        dora.oblida("GHJK2345");
        igual(meu.get("usuari") == null, true, "s'esborra tot, i també l'usuari");
        igual(anna.quants("ABCD2345"), 2, "i deixa de comptar");
        igual(biel.fesServir("GHJK2345"), false, "el seu codi ja no hi és");
        igual(dora.quants("GHJK2345"), 0, "si hi torna, hi entra com un de nou");
        biel.oblida("ABCD2345");
        igual(cesc.fesServir("ABCD2345"), false, "ningú no pot esborrar el codi d'un altre");
        igual(anna.quants("ABCD2345"), 1, "que encara és de qui era");
        System.out.println(be + " proves correctes");
    }
}
