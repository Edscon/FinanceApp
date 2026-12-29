package app.rebot.joc;

import android.app.Activity;
import android.util.Base64;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClient.BillingResponseCode;
import com.android.billingclient.api.BillingClient.ProductType;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.PublicKey;
import java.security.Signature;
import java.security.spec.X509EncodedKeySpec;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Les compres, amb Google Play. Una compra passa per tres llocs: Google la cobra, el joc dona el que s'ha comprat i ho desa, i només
 * llavors el joc diu que ja està lliurada (`consumeix`, o `guarda` si és un passi). Si pel mig es tanca el joc o es queda sense
 * bateria, la compra continua pendent i surt a `pendents` el pròxim cop que s'obre: no es perd mai res que s'hagi pagat.
 */
final class Botiga implements PurchasesUpdatedListener {
    private final Activity app;
    private final String clau;
    private final Runnable avis;
    private final BillingClient client;
    private Serveis.Resposta esperant; // qui ha demanat la compra que hi ha oberta
    private String producte;
    private boolean connectant;
    private final List<Runnable> cua = new ArrayList<>(); // el que espera que hi hagi connexió

    Botiga(Activity app, String clau, Runnable avis) {
        this.app = app;
        this.clau = clau;
        this.avis = avis;
        client = BillingClient.newBuilder(app).setListener(this)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection().build();
        connecta(null);
    }

    void demana(String que, JSONObject amb, final Serveis.Resposta r) {
        final Runnable fes;
        if (que.equals("preus")) fes = () -> preus(amb.optJSONArray("ids"), r);
        else if (que.equals("compra")) fes = () -> compra(amb.optString("id"), r);
        else if (que.equals("pendents")) fes = () -> pendents(r);
        else if (que.equals("guarda")) fes = () -> guarda(amb.optString("rebut"), r);
        else fes = () -> consumeix(amb.optString("rebut"), r);
        connecta(() -> {
            if (client.isReady()) fes.run();
            else r.diu(null);
        });
    }

    /** Corre `llavors` quan hi ha connexió amb Google Play, o quan ja se sap que no n'hi haurà. */
    private void connecta(Runnable llavors) {
        if (client.isReady()) {
            if (llavors != null) llavors.run();
            return;
        }
        if (llavors != null) cua.add(llavors);
        if (connectant) return;
        connectant = true;
        client.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(BillingResult q) {
                app.runOnUiThread(() -> buida());
            }

            @Override
            public void onBillingServiceDisconnected() {
                app.runOnUiThread(() -> buida()); // la biblioteca ja s'hi torna a connectar sola
            }
        });
    }

    private void buida() {
        connectant = false;
        List<Runnable> tots = new ArrayList<>(cua);
        cua.clear();
        for (Runnable x : tots) x.run();
    }

    // ---------- Els preus ----------

    private void detalls(List<String> ids, DetallsFets fet) {
        List<QueryProductDetailsParams.Product> L = new ArrayList<>();
        for (String id : ids) L.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(ProductType.INAPP).build());
        if (L.isEmpty()) {
            fet.son(Collections.emptyList());
            return;
        }
        client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(L).build(), (q, tot) ->
                app.runOnUiThread(() -> fet.son(q.getResponseCode() == BillingResponseCode.OK ? tot.getProductDetailsList() : Collections.emptyList())));
    }

    private interface DetallsFets {
        void son(List<ProductDetails> L);
    }

    private static ProductDetails.OneTimePurchaseOfferDetails oferta(ProductDetails d) {
        List<ProductDetails.OneTimePurchaseOfferDetails> L = d.getOneTimePurchaseOfferDetailsList();
        return L != null && !L.isEmpty() ? L.get(0) : d.getOneTimePurchaseOfferDetails();
    }

    /** El preu de cada producte, tal com l'ha d'ensenyar el joc: el de la botiga del país, amb la seva moneda. */
    private void preus(JSONArray ids, Serveis.Resposta r) {
        List<String> L = new ArrayList<>();
        for (int i = 0; ids != null && i < ids.length(); i++) L.add(ids.optString(i));
        detalls(L, son -> {
            JSONObject preus = new JSONObject();
            for (ProductDetails d : son) {
                ProductDetails.OneTimePurchaseOfferDetails o = oferta(d);
                if (o != null) posa(preus, d.getProductId(), fes("t", o.getFormattedPrice(), "m", o.getPriceAmountMicros(), "c", o.getPriceCurrencyCode()));
            }
            r.diu(preus.length() == 0 ? null : fes("preus", preus));
        });
    }

    // ---------- Comprar ----------

    private void compra(String id, Serveis.Resposta r) {
        if (esperant != null) { // ja n'hi ha una d'oberta
            r.diu(fes("estat", "error"));
            return;
        }
        esperant = r;
        producte = id;
        detalls(Collections.singletonList(id), son -> {
            if (son.isEmpty()) {
                acaba(fes("estat", "error"));
                return;
            }
            ProductDetails d = son.get(0);
            ProductDetails.OneTimePurchaseOfferDetails o = oferta(d);
            BillingFlowParams.ProductDetailsParams.Builder p = BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d);
            if (o != null && o.getOfferToken() != null) p.setOfferToken(o.getOfferToken());
            BillingResult q = client.launchBillingFlow(app, BillingFlowParams.newBuilder().setProductDetailsParamsList(Collections.singletonList(p.build())).build());
            if (q.getResponseCode() != BillingResponseCode.OK) resol(q.getResponseCode());
        });
    }

    @Override
    public void onPurchasesUpdated(BillingResult q, List<Purchase> L) {
        app.runOnUiThread(() -> {
            if (q.getResponseCode() != BillingResponseCode.OK || L == null) {
                resol(q.getResponseCode());
                return;
            }
            boolean altres = false;
            for (Purchase p : L) {
                if (esperant != null && p.getProducts().contains(producte)) acaba(diu(p));
                else altres = true;
            }
            if (altres) avis.run();
        });
    }

    /** No ha anat bé: es diu per què. Si resulta que ja la tenia pagada i sense lliurar, és com si l'acabés de pagar. */
    private void resol(int codi) {
        if (esperant == null) return;
        if (codi == BillingResponseCode.USER_CANCELED) acaba(fes("estat", "cancelat"));
        else if (codi != BillingResponseCode.ITEM_ALREADY_OWNED) acaba(fes("estat", "error", "codi", codi));
        else {
            pagades(L -> {
                for (Purchase p : L) {
                    if (p.getProducts().contains(producte)) {
                        acaba(diu(p));
                        return;
                    }
                }
                acaba(fes("estat", "error", "codi", codi));
            });
        }
    }

    private void acaba(JSONObject que) {
        Serveis.Resposta r = esperant;
        esperant = null;
        producte = null;
        if (r != null) r.diu(que);
    }

    private JSONObject diu(Purchase p) {
        if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) return fes("estat", "pendent");
        if (p.getPurchaseState() != Purchase.PurchaseState.PURCHASED || !esDeGoogle(p)) return fes("estat", "error");
        return fes("estat", "pagat", "rebut", p.getPurchaseToken(), "quan", p.getPurchaseTime());
    }

    // ---------- El que ja s'ha pagat ----------

    private interface Pagades {
        void son(List<Purchase> L);
    }

    /** Les compres pagades que encara no s'han consumit, o null si no s'ha pogut saber. */
    private void pagades(Pagades fet) {
        client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(ProductType.INAPP).build(), (q, L) -> {
            List<Purchase> be = new ArrayList<>();
            for (Purchase p : L) if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED && esDeGoogle(p)) be.add(p);
            app.runOnUiThread(() -> fet.son(be));
        });
    }

    private void pendents(Serveis.Resposta r) {
        pagades(L -> {
            JSONArray son = new JSONArray();
            for (Purchase p : L) for (String id : p.getProducts()) son.put(fes("id", id, "rebut", p.getPurchaseToken(), "quan", p.getPurchaseTime(), "guardat", p.isAcknowledged()));
            r.diu(fes("L", son));
        });
    }

    /** Un passi: queda dit que s'ha lliurat, però continua sent seu, i en un mòbil nou es torna a trobar. */
    private void guarda(String rebut, Serveis.Resposta r) {
        client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(rebut).build(), q ->
                app.runOnUiThread(() -> r.diu(fes("be", q.getResponseCode() == BillingResponseCode.OK))));
    }

    /** La resta: queda lliurat i es pot tornar a comprar. */
    private void consumeix(String rebut, Serveis.Resposta r) {
        client.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(rebut).build(), (q, qual) ->
                app.runOnUiThread(() -> r.diu(fes("be", q.getResponseCode() == BillingResponseCode.OK))));
    }

    /** En tornar al joc es mira si hi ha res pagat des de fora: una compra pendent, o un codi de regal. */
    void torna() {
        if (client.isReady() && esperant == null) pagades(L -> {
            for (Purchase p : L) {
                if (!p.isAcknowledged()) {
                    avis.run();
                    return;
                }
            }
        });
    }

    void tanca() {
        client.endConnection();
    }

    /** Si la compra porta la signatura de Google Play. Sense la clau (a la versió de desenvolupament), se'n refia. */
    private boolean esDeGoogle(Purchase p) {
        if (clau.isEmpty()) return true;
        try {
            PublicKey k = KeyFactory.getInstance("RSA").generatePublic(new X509EncodedKeySpec(Base64.decode(clau, Base64.DEFAULT)));
            Signature s = Signature.getInstance("SHA1withRSA");
            s.initVerify(k);
            s.update(p.getOriginalJson().getBytes(StandardCharsets.UTF_8));
            return s.verify(Base64.decode(p.getSignature(), Base64.DEFAULT));
        } catch (GeneralSecurityException | IllegalArgumentException e) {
            return false;
        }
    }

    // ---------- JSON ----------

    static JSONObject fes(Object... parells) {
        JSONObject o = new JSONObject();
        for (int i = 0; i + 1 < parells.length; i += 2) posa(o, (String) parells[i], parells[i + 1]);
        return o;
    }

    static void posa(JSONObject o, String k, Object v) {
        try {
            o.put(k, v);
        } catch (JSONException e) {
            throw new IllegalArgumentException(e);
        }
    }
}
