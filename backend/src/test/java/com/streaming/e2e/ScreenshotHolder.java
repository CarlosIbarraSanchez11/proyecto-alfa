package com.streaming.e2e;

import java.util.function.Supplier;

/** Puente entre cada test (Selenium/Playwright) y {@link AllureScreenshotExtension}. */
public final class ScreenshotHolder {

    private static final ThreadLocal<Supplier<byte[]>> PROVIDER = new ThreadLocal<>();

    private ScreenshotHolder() {}

    public static void register(Supplier<byte[]> provider) {
        PROVIDER.set(provider);
    }

    public static void clear() {
        PROVIDER.remove();
    }

    static byte[] capture() {
        Supplier<byte[]> p = PROVIDER.get();
        return p == null ? null : p.get();
    }
}
