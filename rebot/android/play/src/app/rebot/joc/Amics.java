package app.rebot.joc;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;

import com.android.installreferrer.api.InstallReferrerClient;
import com.android.installreferrer.api.InstallReferrerStateListener;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Els codis d'amic (vegeu Convits), i el codi amb què s'ha instal·lat el joc, si s'hi ha arribat per l'enllaç d'algú. */
final class Amics {
    private final Activity app;
    private final Convits convits;
    private final ExecutorService fil = Executors.newSingleThreadExecutor();

    Amics(Activity app, String projecte, String clau) {
        this.app = app;
        final SharedPreferences p = app.getSharedPreferences("amics", Context.MODE_PRIVATE);
        convits = new Convits(projecte, clau, new Convits.Memoria() {
            @Override
            public String llegeix(String k) {
                return p.getString(k, null);
            }

            @Override
            public void escriu(String k, String v) {
                p.edit().putString(k, v).apply();
            }
        });
    }

    void demana(String que, JSONObject amb, Serveis.Resposta r) {
        if (que.equals("enllac")) {
            enllac(r);
            return;
        }
        String codi = amb.optString("c");
        fil.execute(() -> {
            JSONObject o = null;
            try {
                if (que.equals("oblida")) {
                    convits.oblida(codi);
                    o = Botiga.fes("be", true);
                } else o = que.equals("codi") ? Botiga.fes("be", convits.fesServir(codi)) : Botiga.fes("n", convits.quants(codi));
            } catch (IOException | JSONException | RuntimeException e) {
                // sense connexió: el joc ho diu i es torna a provar un altre dia
            }
            JSONObject que2 = o;
            app.runOnUiThread(() -> r.diu(que2));
        });
    }

    /** El codi que portava l'enllaç de Google Play (…&referrer=codi%3DXXXXXXXX): { c }, buit si no n'hi havia cap. */
    private void enllac(Serveis.Resposta r) {
        final InstallReferrerClient c = InstallReferrerClient.newBuilder(app).build();
        c.startConnection(new InstallReferrerStateListener() {
            private boolean dit;

            private void diu(JSONObject o) {
                if (dit) return;
                dit = true;
                app.runOnUiThread(() -> r.diu(o));
            }

            @Override
            public void onInstallReferrerSetupFinished(int codi) {
                try {
                    if (codi != InstallReferrerClient.InstallReferrerResponse.OK) {
                        diu(null);
                        return;
                    }
                    String x = Uri.parse("https://r/?" + c.getInstallReferrer().getInstallReferrer()).getQueryParameter("codi");
                    diu(Botiga.fes("c", x != null && x.matches(Convits.SIGNES) ? x : ""));
                } catch (Exception e) {
                    diu(null);
                } finally {
                    c.endConnection();
                }
            }

            @Override
            public void onInstallReferrerServiceDisconnected() {
                diu(null);
            }
        });
    }

    void tanca() {
        fil.shutdown();
    }
}
