package app.rebot.joc;

import android.app.Activity;

import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.SnapshotsClient;
import com.google.android.gms.games.snapshot.Snapshot;
import com.google.android.gms.games.snapshot.SnapshotMetadataChange;

import org.json.JSONObject;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

/**
 * La partida desada al compte, amb Google Play Games: qui entra amb el seu compte la troba a qualsevol mòbil. N'hi ha una de sola. Si dos
 * mòbils n'han desat una alhora, es queda la més avançada (`avenc`, que compta el joc).
 */
final class Nuvol {
    private static final String NOM = "partida";

    private final Activity app;

    Nuvol(Activity app) {
        this.app = app;
    }

    private interface Oberta {
        void es(Snapshot s) throws IOException;
    }

    private void obre(Serveis.Resposta r, Oberta fes) {
        PlayGames.getSnapshotsClient(app).open(NOM, true, SnapshotsClient.RESOLUTION_POLICY_HIGHEST_PROGRESS).addOnCompleteListener(app, q -> {
            Snapshot s = q.isSuccessful() && q.getResult() != null && !q.getResult().isConflict() ? q.getResult().getData() : null;
            if (s == null) {
                r.diu(null);
                return;
            }
            try {
                fes.es(s);
            } catch (IOException e) {
                r.diu(null);
            }
        });
    }

    /** { text }: la partida que hi ha desada, o un text buit si encara no n'hi ha cap. */
    void llegeix(Serveis.Resposta r) {
        obre(r, s -> {
            JSONObject que = Botiga.fes("text", new String(s.getSnapshotContents().readFully(), StandardCharsets.UTF_8));
            PlayGames.getSnapshotsClient(app).discardAndClose(s);
            r.diu(que);
        });
    }

    void desa(String text, long avenc, Serveis.Resposta r) {
        if (text.isEmpty()) {
            r.diu(null);
            return;
        }
        obre(r, s -> {
            s.getSnapshotContents().writeBytes(text.getBytes(StandardCharsets.UTF_8));
            PlayGames.getSnapshotsClient(app).commitAndClose(s, new SnapshotMetadataChange.Builder().setDescription("Rebot").setProgressValue(avenc).build())
                    .addOnCompleteListener(app, q -> r.diu(Botiga.fes("be", q.isSuccessful())));
        });
    }
}
