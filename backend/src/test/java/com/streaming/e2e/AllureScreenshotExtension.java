package com.streaming.e2e;

import io.qameta.allure.Allure;
import org.junit.jupiter.api.extension.AfterTestExecutionCallback;
import org.junit.jupiter.api.extension.ExtensionContext;

import java.io.ByteArrayInputStream;

/**
 * Listener JUnit 5: adjunta al reporte Allure una captura de pantalla al terminar cada test
 * (exitoso o fallido). Se ejecuta ANTES de @AfterEach, cuando el navegador sigue abierto.
 */
public class AllureScreenshotExtension implements AfterTestExecutionCallback {

    @Override
    public void afterTestExecution(ExtensionContext context) {
        boolean failed = context.getExecutionException().isPresent();
        try {
            byte[] png = ScreenshotHolder.capture();
            if (png != null) {
                Allure.addAttachment(failed ? "Captura (FALLO)" : "Captura (final)",
                        "image/png", new ByteArrayInputStream(png), "png");
            }
        } catch (Exception e) {
            // Nunca ocultar el resultado real del test por un problema al capturar.
            Allure.addAttachment("Captura no disponible", "text/plain", e.toString());
        }
    }
}
