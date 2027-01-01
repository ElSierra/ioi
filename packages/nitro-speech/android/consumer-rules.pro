# Nitro's JNI factories resolve these implementation names and constructors at runtime.
-keep class com.margelo.nitro.ioispeech.HybridIoi* {
    public <init>(...);
}

