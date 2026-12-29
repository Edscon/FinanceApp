package app.rebot.joc;

import android.app.Activity;

import com.google.android.gms.games.LeaderboardsClient;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.Player;
import com.google.android.gms.games.leaderboard.LeaderboardScore;
import com.google.android.gms.games.leaderboard.LeaderboardVariant;
import com.google.android.gms.tasks.Task;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Map;
import java.util.TreeMap;

/**
 * El compte i el rànquing, amb Google Play Games (la partida desada és a Nuvol). Cada llista del joc és un marcador de la consola (els identificadors són a play.properties), i
 * Google en porta sol la part de la setmana i la de sempre. Amb quin heroi s'ha fet la marca va a l'etiqueta de cada puntuació.
 */
final class Jocs {
    private static final int TANTS = 25; // el màxim que Google dona de cop

    private final Activity app;
    private final JSONObject marcadors;
    private final Nuvol nuvol;

    Jocs(Activity app) {
        this.app = app;
        nuvol = new Nuvol(app);
        JSONObject m;
        try {
            m = new JSONObject(BuildConfig.MARCADORS);
        } catch (org.json.JSONException e) {
            m = new JSONObject();
        }
        marcadors = m;
    }

    void demana(String que, JSONObject amb, Serveis.Resposta r) {
        if (que.equals("entra")) entra(r);
        else if (que.equals("puntua")) puntua(amb, r);
        else if (que.equals("nuvol")) nuvol.llegeix(r);
        else if (que.equals("desa")) nuvol.desa(amb.optString("text"), amb.optLong("avenc"), r);
        else llista(amb, r);
    }

    /** Entra amb el compte de Play Games del mòbil. Si ja hi era, ni es nota. */
    private void entra(Serveis.Resposta r) {
        PlayGames.getGamesSignInClient(app).isAuthenticated().addOnCompleteListener(app, q -> {
            if (q.isSuccessful() && q.getResult().isAuthenticated()) qui(r);
            else PlayGames.getGamesSignInClient(app).signIn().addOnCompleteListener(app, s -> {
                if (s.isSuccessful() && s.getResult().isAuthenticated()) qui(r);
                else r.diu(null);
            });
        });
    }

    private void qui(Serveis.Resposta r) {
        PlayGames.getPlayersClient(app).getCurrentPlayer().addOnCompleteListener(app, q ->
                r.diu(q.isSuccessful() && q.getResult() != null ? Botiga.fes("nom", q.getResult().getDisplayName()) : null));
    }

    private void puntua(JSONObject amb, Serveis.Resposta r) {
        String id = marcadors.optString(amb.optString("id"));
        if (id.isEmpty()) {
            r.diu(null);
            return;
        }
        PlayGames.getLeaderboardsClient(app).submitScoreImmediate(id, amb.optLong("v"), amb.optString("h").replaceAll("[^A-Za-z0-9._~-]", ""))
                .addOnCompleteListener(app, q -> r.diu(q.isSuccessful() ? Botiga.fes("be", true) : null));
    }

    /** Els primers i els que queden a prop de qui juga: { L: [{ n, name, v, h, jo }] }, per ordre. */
    private void llista(JSONObject amb, Serveis.Resposta r) {
        String id = marcadors.optString(amb.optString("id"));
        if (id.isEmpty()) {
            r.diu(null);
            return;
        }
        int abast = amb.optString("abast").equals("setmana") ? LeaderboardVariant.TIME_SPAN_WEEKLY : LeaderboardVariant.TIME_SPAN_ALL_TIME;
        LeaderboardsClient c = PlayGames.getLeaderboardsClient(app);
        PlayGames.getPlayersClient(app).getCurrentPlayerId().addOnCompleteListener(app, jo -> {
            String meu = jo.isSuccessful() ? jo.getResult() : "";
            Map<Long, JSONObject> tots = new TreeMap<>();
            c.loadTopScores(id, abast, LeaderboardVariant.COLLECTION_PUBLIC, TANTS).addOnCompleteListener(app, dalt -> {
                boolean be = posa(tots, dalt, meu);
                c.loadPlayerCenteredScores(id, abast, LeaderboardVariant.COLLECTION_PUBLIC, TANTS).addOnCompleteListener(app, prop -> {
                    posa(tots, prop, meu);
                    r.diu(be ? Botiga.fes("L", new JSONArray(tots.values())) : null);
                });
            });
        });
    }

    private static boolean posa(Map<Long, JSONObject> tots, Task<com.google.android.gms.games.AnnotatedData<LeaderboardsClient.LeaderboardScores>> q, String meu) {
        if (!q.isSuccessful() || q.getResult() == null || q.getResult().get() == null) return false;
        LeaderboardsClient.LeaderboardScores son = q.getResult().get();
        for (LeaderboardScore x : son.getScores()) {
            Player p = x.getScoreHolder();
            if (x.getRank() < 1) continue;
            boolean jo = p != null && p.getPlayerId().equals(meu);
            // Dos que empaten tenen el mateix lloc: no n'ha de desaparèixer cap
            long clau = x.getRank() * 1000;
            while (tots.containsKey(clau) && !mateix(tots.get(clau), x)) clau++;
            tots.put(clau, Botiga.fes("n", x.getRank(), "name", x.getScoreHolderDisplayName(), "v", x.getRawScore(), "h", x.getScoreTag() == null ? "" : x.getScoreTag(), "jo", jo));
        }
        son.release();
        return true;
    }

    private static boolean mateix(JSONObject a, LeaderboardScore b) {
        return a.optString("name").equals(b.getScoreHolderDisplayName()) && a.optLong("v") == b.getRawScore();
    }
}
