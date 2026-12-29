package app.rebot.joc;

import android.app.Application;

import com.google.android.gms.games.PlayGamesSdk;

/** Google Play Games s'ha d'engegar aquí, abans que hi hagi cap pantalla. */
public class Aplicacio extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        if (!BuildConfig.JOCS.isEmpty()) PlayGamesSdk.initialize(this);
    }
}
