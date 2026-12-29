package app.rebot.joc;

import android.app.Activity;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentInformation.PrivacyOptionsRequirementStatus;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

/**
 * Els anuncis amb premi, amb AdMob. Només en surt un quan qui juga toca un botó que porta la marca de l'anunci: no n'hi ha cap més.
 * Abans de res es demana el permís que toca (a Europa, el formulari de privacitat de Google); sense permís, no es demana cap anunci.
 */
final class Anuncis {
    private static final long CADUCA = 55 * 60 * 1000; // Google els dona una hora
    private static final long PACIENCIA = 8000; // el que s'espera un anunci que encara no ha arribat

    private final Activity app;
    private final String unitat;
    private final ConsentInformation permis;
    private final Handler rellotge = new Handler(Looper.getMainLooper());
    private boolean engegat;
    private boolean carregant;
    private boolean obert;
    private boolean vist;
    private RewardedAd anunci;
    private long carregat;
    private Runnable quanArribi;

    Anuncis(Activity app, String unitat) {
        this.app = app;
        this.unitat = unitat;
        permis = UserMessagingPlatform.getConsentInformation(app);
    }

    boolean obert() {
        return obert;
    }

    void demana(String que, Serveis.Resposta r) {
        if (que.equals("prepara")) prepara(r);
        else if (que.equals("privacitat")) UserMessagingPlatform.showPrivacyOptionsForm(app, mal -> r.diu(Botiga.fes("be", mal == null)));
        else mostra(r);
    }

    /** Es demana un cop cada vegada que s'obre el joc: el permís, si cal, i el primer anunci, que quedi a punt. */
    private void prepara(Serveis.Resposta r) {
        permis.requestConsentInfoUpdate(app, new ConsentRequestParameters.Builder().build(),
                () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(app, mal -> preparat(r)),
                mal -> preparat(r)); // sense connexió, val el permís de l'últim cop
        engega();
    }

    private void preparat(Serveis.Resposta r) {
        engega();
        r.diu(Botiga.fes("pot", permis.canRequestAds(), "privacitat", permis.getPrivacyOptionsRequirementStatus() == PrivacyOptionsRequirementStatus.REQUIRED));
    }

    private void engega() {
        if (engegat || !permis.canRequestAds()) return;
        engegat = true;
        // El joc és per a adolescents i adults: res que passi d'aquí
        MobileAds.setRequestConfiguration(new RequestConfiguration.Builder().setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_T).build());
        new Thread(() -> MobileAds.initialize(app, estat -> app.runOnUiThread(this::carrega))).start();
    }

    private boolean aPunt() {
        return anunci != null && SystemClock.elapsedRealtime() - carregat < CADUCA;
    }

    private void carrega() {
        if (carregant || aPunt() || !engegat) return;
        carregant = true;
        RewardedAd.load(app, unitat, new AdRequest.Builder().build(), new RewardedAdLoadCallback() {
            @Override
            public void onAdLoaded(RewardedAd ad) {
                carregant = false;
                anunci = ad;
                carregat = SystemClock.elapsedRealtime();
                arriba();
            }

            @Override
            public void onAdFailedToLoad(LoadAdError mal) {
                carregant = false;
                anunci = null;
                arriba();
            }
        });
    }

    private void arriba() {
        Runnable q = quanArribi;
        quanArribi = null;
        if (q != null) {
            rellotge.removeCallbacks(q);
            q.run();
        }
    }

    /** Torna { vist: cert } si s'ha vist sencer. Si no: { vist: fals, cap: cert } quan no n'hi havia cap per ensenyar. */
    private void mostra(Serveis.Resposta r) {
        engega();
        if (obert || quanArribi != null) r.diu(Botiga.fes("vist", false));
        else if (aPunt()) ensenya(r);
        else {
            anunci = null;
            quanArribi = () -> {
                quanArribi = null;
                if (aPunt()) ensenya(r);
                else r.diu(Botiga.fes("vist", false, "cap", true));
            };
            rellotge.postDelayed(quanArribi, PACIENCIA);
            carrega();
            if (!carregant) arriba();
        }
    }

    private void ensenya(Serveis.Resposta r) {
        RewardedAd ad = anunci;
        anunci = null;
        obert = true;
        vist = false;
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override
            public void onAdDismissedFullScreenContent() {
                tancat(r, false);
            }

            @Override
            public void onAdFailedToShowFullScreenContent(AdError mal) {
                tancat(r, true);
            }
        });
        ad.show(app, premi -> vist = true); // Google l'avisa sempre abans que es tanqui
    }

    private void tancat(Serveis.Resposta r, boolean cap) {
        obert = false;
        r.diu(cap ? Botiga.fes("vist", false, "cap", true) : Botiga.fes("vist", vist));
        carrega(); // el següent
    }
}
