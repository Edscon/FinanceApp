# El que crida la pàgina del joc (window.RebotApp)
-keepclassmembers class app.rebot.joc.Pont {
    @android.webkit.JavascriptInterface <methods>;
}
-keepattributes JavascriptInterface
